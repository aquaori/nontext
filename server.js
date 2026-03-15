const express = require("express");
const cors = require("cors");
const path = require("path");
const i18next = require("i18next");
const i18nextMiddleware = require("i18next-http-middleware");

// 导入文本生成器模块
const textGenerator = require("./lib/textGenerator");

const app = express();

// 解析命令行参数 -p <PORT>
const args = process.argv.slice(2);
let portArg = null;
const pIndex = args.indexOf("-p");
if (pIndex !== -1 && args.length > pIndex + 1) {
    portArg = args[pIndex + 1];
}

const PORT = process.env.PORT || portArg || 3000;
// 设定：是否开启HTML前端
const ENABLE_HTML = true;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志中间件 (放在静态文件服务之前)
app.use((req, res, next) => {
    const start = Date.now();
    const colors = {
        reset: "\x1b[0m",
        method: "\x1b[36m", // Cyan
        dim: "\x1b[2m",
        red: "\x1b[31m",
        yellow: "\x1b[33m",
        green: "\x1b[32m",
    };

    res.on("finish", () => {
        const duration = Date.now() - start;
        let statusColor = colors.green;
        if (res.statusCode >= 500) statusColor = colors.red;
        else if (res.statusCode >= 400) statusColor = colors.yellow;
        else if (res.statusCode >= 300) statusColor = colors.dim;

        // 1. 屏蔽静态资源日志 (css, js, json, images等)
        const isStatic =
            /\.(css|js|json|png|jpg|jpeg|ico|svg|map|woff|woff2)$/i.test(
                req.url,
            );
        // 如果是静态资源且请求成功(2xx/3xx)，则不打印日志
        if (isStatic && res.statusCode < 400) return;

        console.log(
            `${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset}`,
            `${colors.method}${req.method}${colors.reset}`,
            req.url,
            `${statusColor}${res.statusCode}${colors.reset}`,
            `${colors.dim}+${duration}ms${colors.reset}`,
        );
    });

    next();
});

// 2. 只有在 ENABLE_HTML 为 true 时才提供静态文件服务
if (ENABLE_HTML) {
    app.use(express.static(path.join(__dirname, "public")));

    // 初始化i18n
    i18next.use(i18nextMiddleware.LanguageDetector).init({
        fallbackLng: "en",
        preload: ["en", "zh"],
        resources: {
            en: require("./public/locales/en.json"),
            zh: require("./public/locales/zh.json"),
        },
    });

    app.use(i18nextMiddleware.handle(i18next));
}

// API路由
app.post("/api/generate", (req, res) => {
    try {
        const {
            length = -1,
            language = "null",
            logicLevel = -1,
            includeWords = [],
            excludeWords = [],
        } = req.body;

        // 参数验证
        const isLengthInvalid =
            length === -1 || isNaN(length) || length <= 0 || length > 10000;
        const isLanguageInvalid =
            language === "null" || !["en", "zh"].includes(language);
        const isLogicInvalid =
            logicLevel === -1 ||
            ![0, 1, 2, 3, 4, 5].includes(Number(logicLevel));

        if (isLengthInvalid || isLanguageInvalid || isLogicInvalid) {
            return res.status(400).json({
                code: 400,
                message: req.t("invalidParameters"),
                data: [],
            });
        }

        // 生成文本
        const generatedText = textGenerator.generate({
            length,
            language,
            logicLevel,
            includeWords,
            excludeWords,
        });

        res.json({
            code: 200,
            message: req.t("success"),
            data: { text: generatedText },
        });
    } catch (error) {
        console.error("Text generation error:", error);
        res.status(500).json({
            code: 500,
            message: req.t("errors.serverError") || "Server Error",
            data: [],
        });
    }
});

// 主页路由
app.get("/", (req, res) => {
    // 检查是否启用HTML
    if (!ENABLE_HTML) {
        return res.status(403).send("<pre>Cannot GET /</pre>");
    } else {
        res.sendFile(path.join(__dirname, "public", "index.html"));
    }
});

// 启动服务器
app.listen(PORT, () => {
    // ANSI 颜色定义
    const colors = {
        reset: "\x1b[0m",
        bright: "\x1b[1m",
        dim: "\x1b[2m",
        cyan: "\x1b[36m",
        green: "\x1b[32m",
        yellow: "\x1b[33m",
        blue: "\x1b[34m",
        magenta: "\x1b[35m",
        white: "\x1b[37m",
        bgBlue: "\x1b[44m",
    };

    const banner = `
${colors.cyan}${colors.bright}
  _   _             _______        _   
 | \\ | |           |__   __|      | |  
 |  \\| | ___  _ __    | | _____  _| |_ 
 | . \` |/ _ \\| '_ \\   | |/ _ \\ \\/ / __|
 | |\\  | (_) | | | |  | |  __/>  <| |_ 
 |_| \\_|\\___/|_| |_|  |_|\\___/_/\\_\\__|
${colors.reset}
                                      
${colors.dim}:: NonText Generator v1.0.0 ::${colors.reset}
`;

    console.clear();
    console.log(banner);
    console.log(`${colors.green}✔ Server started successfully${colors.reset}`);

    console.log(`\n${colors.bright}Access URLs:${colors.reset}`);
    if (ENABLE_HTML) {
        console.log(
            `  ${colors.white}Local:${colors.reset}    ${colors.cyan}http://localhost:${PORT}/${colors.reset}`,
        );
    } else {
        console.log(
            `  ${colors.white}Local:${colors.reset}    ${colors.dim}(Frontend Disabled)${colors.reset}`,
        );
    }
    console.log(
        `  ${colors.white}API:${colors.reset}      ${colors.cyan}http://localhost:${PORT}/api/generate${colors.reset}`,
    );

    console.log(
        `\n${colors.dim}[${new Date().toLocaleTimeString()}] Waiting for requests...${colors.reset}\n`,
    );
});
