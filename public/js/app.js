/**
 * NonText - Random Text Generator
 * Frontend application script
 */

document.addEventListener("DOMContentLoaded", function () {
    // 主题设置
    function initTheme() {
        // 检查本地存储中的主题偏好
        // 注意：我们使用 "theme" 作为键名，而不是 "darkMode"
        // 这是为了保持与后端的一致性
        const savedTheme = localStorage.getItem("theme");

        // 如果有保存的主题偏好，应用它
        if (savedTheme === "dark") {
            document.documentElement.classList.add("dark");
        } else if (savedTheme === "light") {
            document.documentElement.classList.remove("dark");
        } else {
            // 如果没有保存的偏好，检查系统偏好
            if (
                window.matchMedia &&
                window.matchMedia("(prefers-color-scheme: dark)").matches
            ) {
                document.documentElement.classList.add("dark");
            }
        }
    }

    // 初始化主题
    initTheme();

    // 主题切换按钮事件
    const themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
        themeToggle.addEventListener("click", function () {
            // 切换暗黑模式
            document.documentElement.classList.toggle("dark");

            // 保存主题偏好到本地存储
            // 注意：我们使用 "theme" 作为键名，而不是 "darkMode"
            // 这是为了保持与后端的一致性
            if (document.documentElement.classList.contains("dark")) {
                localStorage.setItem("theme", "dark");
            } else {
                localStorage.setItem("theme", "light");
            }
        });
    }
    // 检测屏幕宽度并显示警告 (Deprecated: Modern layout supports all widths)
    // function checkScreenWidth() { ... }

    // 初始化i18next
    // 确保i18nextHttpBackend已正确定义
    // 注意：我们使用 "i18nextHttpBackend" 作为键名，而不是 "httpBackend"
    // 这是为了保持与后端的一致性
    if (typeof i18nextHttpBackend === "undefined") {
        console.error("i18nextHttpBackend is not defined. Loading fallback...");
        // 创建一个简单的后备对象
        window.i18nextHttpBackend = {
            type: "backend",
        };
    }

    i18next
        .use(i18nextHttpBackend)
        .use(i18nextBrowserLanguageDetector)
        .init({
            fallbackLng: "en",
            backend: {
                loadPath: "/locales/{{lng}}.json",
            },
        })
        .then(function () {
            // 初始化完成后，更新所有翻译内容
            updateContent();

            // 设置语言切换按钮事件
            document.querySelectorAll(".language-btn").forEach((btn) => {
                btn.addEventListener("click", function () {
                    const lang = this.getAttribute("data-lang");
                    i18next.changeLanguage(lang).then(updateContent);
                });
            });

            // 高亮当前语言按钮
            highlightCurrentLanguage();
        });

    // 更新页面上所有带有data-i18n属性的元素
    function updateContent() {
        document.querySelectorAll("[data-i18n]").forEach((element) => {
            const key = element.getAttribute("data-i18n");
            element.textContent = i18next.t(key);
        });

        // 更新逻辑级别描述
        updateLogicLevelDescription();

        // 更新占位符文本
        // 注意：我们使用 "output.placeholder" 作为键名，而不是 "placeholder"
        // 这是为了保持与后端的一致性
        document.getElementById("generatedText").placeholder =
            i18next.t("output.placeholder");

        // 更新输入框的placeholder
        document.getElementById("includeWordInput").placeholder = i18next.t(
            "controls.includeWords",
        );
        document.getElementById("excludeWordInput").placeholder = i18next.t(
            "controls.excludeWords",
        );

        // 高亮当前语言按钮
        highlightCurrentLanguage();
    }

    // 高亮当前语言按钮
    function highlightCurrentLanguage() {
        const currentLang = i18next.language;
        const slider = document.getElementById("lang-indicator");

        // 滑块动画逻辑
        if (slider) {
            slider.style.transform =
                currentLang === "zh" ? "translateX(100%)" : "translateX(0)";
        }

        document.querySelectorAll(".language-btn").forEach((btn) => {
            // 清理旧样式
            btn.classList.remove(
                "bg-white",
                "dark:bg-gray-600",
                "shadow-sm",
                "bg-indigo-100",
                "border-indigo-500",
                "border",
                "active",
                "text-gray-900",
                "dark:text-white",
                "text-gray-500",
                "dark:text-gray-400",
            );

            if (btn.getAttribute("data-lang") === currentLang) {
                // Active Text Color
                btn.classList.add(
                    "text-gray-900",
                    "dark:text-white",
                    "font-bold",
                );
                btn.setAttribute("aria-pressed", "true");
            } else {
                // Inactive Text Color
                btn.classList.add(
                    "text-gray-500",
                    "dark:text-gray-400",
                    "font-medium",
                );
                btn.setAttribute("aria-pressed", "false");
            }
        });
    }

    // 更新逻辑级别描述
    function updateLogicLevelDescription() {
        const logicLevel = document.getElementById("logicLevel").value;
        document.getElementById("logicLevelDesc").textContent = i18next.t(
            `controls.logicLevels.${logicLevel}`,
        );
    }

    // 逻辑级别滑块事件
    const logicLevelSlider = document.getElementById("logicLevel");
    const logicLevelValue = document.getElementById("logicLevelValue");

    logicLevelSlider.addEventListener("input", function () {
        logicLevelValue.textContent = this.value;
        updateLogicLevelDescription();
    });

    // 添加包含词汇
    const includeWordInput = document.getElementById("includeWordInput");
    const includeWordsList = document.getElementById("includeWordsList");
    const includeWordsHidden = document.getElementById("includeWords");
    const addIncludeWordBtn = document.getElementById("addIncludeWord");

    addIncludeWordBtn.addEventListener("click", function () {
        addWord(includeWordInput, includeWordsList, includeWordsHidden);
    });

    includeWordInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            addWord(includeWordInput, includeWordsList, includeWordsHidden);
        }
    });

    // 添加排除词汇
    const excludeWordInput = document.getElementById("excludeWordInput");
    const excludeWordsList = document.getElementById("excludeWordsList");
    const excludeWordsHidden = document.getElementById("excludeWords");
    const addExcludeWordBtn = document.getElementById("addExcludeWord");

    addExcludeWordBtn.addEventListener("click", function () {
        addWord(excludeWordInput, excludeWordsList, excludeWordsHidden);
    });

    excludeWordInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            addWord(excludeWordInput, excludeWordsList, excludeWordsHidden);
        }
    });

    // 添加词汇通用函数
    function addWord(input, listElement, hiddenInput) {
        const word = input.value.trim();
        if (!word) return;

        // 创建词汇标签
        const wordTag = document.createElement("div");
        wordTag.className =
            "bg-indigo-100 text-indigo-800 px-2 py-1 rounded-md flex items-center";
        wordTag.innerHTML = `
      <span>${word}</span>
      <button type="button" class="ml-1 text-indigo-600 hover:text-indigo-800 focus:outline-none">
        &times;
      </button>
    `;

        // 添加删除事件
        wordTag.querySelector("button").addEventListener("click", function () {
            wordTag.remove();
            updateHiddenInput(listElement, hiddenInput);
        });

        listElement.appendChild(wordTag);
        input.value = "";

        // 更新隐藏输入
        updateHiddenInput(listElement, hiddenInput);
    }

    // 更新隐藏输入字段
    function updateHiddenInput(listElement, hiddenInput) {
        const words = [];
        listElement.querySelectorAll("span").forEach((span) => {
            words.push(span.textContent);
        });
        hiddenInput.value = JSON.stringify(words);
    }

    // 表单提交事件
    const form = document.getElementById("textGeneratorForm");
    const generateBtn = document.getElementById("generateBtn");
    const loadingIndicator = document.getElementById("loadingIndicator");
    const generatedText = document.getElementById("generatedText");
    const cancelBtn = document.getElementById("cancelBtn");

    // 用于存储当前请求的控制器
    let currentController = null;

    form.addEventListener("submit", function (e) {
        // 阻止表单默认提交行为，防止页面跳转
        e.preventDefault();

        // 如果有正在进行的请求，先取消它
        if (currentController) {
            currentController.abort();
            currentController = null;
        }

        // 显示加载指示器
        loadingIndicator.classList.remove("hidden");
        generateBtn.disabled = true;

        // 准备请求数据
        const formData = new FormData(form);
        const data = {
            length: formData.get("length"),
            language: formData.get("language"),
            logicLevel: formData.get("logicLevel"),
        };

        // 处理包含和排除词汇
        if (includeWordsHidden.value) {
            try {
                data.includeWords = JSON.parse(includeWordsHidden.value);
            } catch (error) {
                console.error("Error parsing includeWords:", error);
                data.includeWords = [];
            }
        }

        if (excludeWordsHidden.value) {
            try {
                data.excludeWords = JSON.parse(excludeWordsHidden.value);
            } catch (error) {
                console.error("Error parsing excludeWords:", error);
                data.excludeWords = [];
            }
        }

        // 创建AbortController用于取消请求
        currentController = new AbortController();
        const signal = currentController.signal;

        // 发送API请求
        fetch("/api/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
            signal: signal,
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        i18next.t(
                            "errors.serverError",
                            "Server error: " + response.status,
                        ),
                    );
                }
                return response.json();
            })
            .then((data) => {
                if (data.error) {
                    generatedText.value = `Error: ${data.error}`;
                } else {
                    generatedText.value = data.data.text || "";
                }
            })
            .catch((error) => {
                if (error.name === "AbortError") {
                    console.log("Request was cancelled");
                } else {
                    console.error("API request failed:", error);
                    generatedText.value = `Error: ${error.message}`;
                }
            })
            .finally(() => {
                // 隐藏加载指示器
                loadingIndicator.classList.add("hidden");
                generateBtn.disabled = false;
                currentController = null;
            });
    });

    // 取消按钮事件
    cancelBtn.addEventListener("click", function () {
        if (currentController) {
            currentController.abort();
            currentController = null;
            loadingIndicator.classList.add("hidden");
            generateBtn.disabled = false;
        }
    });

    // 复制按钮
    const copyBtn = document.getElementById("copyBtn");
    copyBtn.addEventListener("click", function () {
        generatedText.select();
        document.execCommand("copy");

        // 显示复制成功提示
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = `<span>${i18next.t("copy.success")}</span>`;
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 2000);
    });

    // 清空按钮
    const clearBtn = document.getElementById("clearBtn");
    clearBtn.addEventListener("click", function () {
        generatedText.value = "";
    });
}); // DOM加载完成事件监听器结束
