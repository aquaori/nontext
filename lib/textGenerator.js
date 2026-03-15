/**
 * NonText - Random Text Generator
 * Core text generation module
 */

const fs = require('fs');
const path = require('path');

// 加载语料库和句式模板
const enWords = require('../data/en_words.json');
const zhWords = require('../data/zh_words.json');
const sentencePatterns = require('../data/sentence_patterns.json');

/**
 * 随机选择数组中的一个元素
 * @param {Array} array - 输入数组
 * @returns {*} - 随机选择的元素
 */
const getRandomElement = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

/**
 * 根据词性随机获取一个词
 * @param {Object} wordsData - 语料库数据
 * @param {string} partOfSpeech - 词性
 * @returns {string} - 随机选择的词
 */
const getRandomWord = (wordsData, partOfSpeech) => {
  if (!wordsData[partOfSpeech] || wordsData[partOfSpeech].length === 0) {
    return partOfSpeech; // 如果没有该词性的词，返回词性本身作为占位符
  }
  return getRandomElement(wordsData[partOfSpeech]);
};

/**
 * 完全随机生成文本（逻辑级别0）
 * @param {Object} options - 生成选项
 * @returns {string} - 生成的文本
 */
const generateRandomText = (options) => {
  const { length, language, includeWords = [], excludeWords = [] } = options;
  const wordsData = language === 'zh' ? zhWords : enWords;
  
  // 将所有词汇放入一个数组
  let allWords = [];
  Object.values(wordsData).forEach(wordArray => {
    allWords = allWords.concat(wordArray);
  });
  
  // 过滤掉排除的词汇
  if (excludeWords.length > 0) {
    allWords = allWords.filter(word => !excludeWords.includes(word));
  }
  
  // 确保包含指定的词汇
  const includedWords = includeWords.filter(word => !excludeWords.includes(word));
  
  let result = '';
  let currentLength = 0;
  const targetLength = length;
  
  // 确保包含指定的词汇
  let remainingIncludeWords = [...includedWords];
  
  while (currentLength < targetLength) {
    let word;
    
    // 如果还有必须包含的词，优先使用
    if (remainingIncludeWords.length > 0 && Math.random() > 0.7) {
      word = remainingIncludeWords.shift();
    } else {
      word = getRandomElement(allWords);
    }
    
    // 添加空格（英文）或直接连接（中文）
    if (language === 'en') {
      if (result && !result.endsWith(' ')) {
        result += ' ';
      }
      result += word;
    } else {
      result += word;
    }
    
    currentLength = result.length;
    
    // 随机添加标点符号
    if (Math.random() > 0.9 && currentLength < targetLength - 2) {
      const punctuation = language === 'en' ? 
        getRandomElement(['.', ',', '!', '?', ';', ':', ' - ']) : 
        getRandomElement(['。', '，', '！', '？', '；', '：', '、']);
      result += punctuation;
      
      // 英文句号后大写下一个单词
      if (language === 'en' && (punctuation === '.' || punctuation === '!' || punctuation === '?')) {
        result += ' ';
      }
    }
  }
  
  // 确保文本以适当的标点符号结束
  const endPunctuation = language === 'en' ? '.' : '。';
  if (!result.endsWith(endPunctuation) && !result.endsWith('!') && !result.endsWith('?') && 
      !result.endsWith('。') && !result.endsWith('！') && !result.endsWith('？')) {
    result += endPunctuation;
  }
  
  return result;
};

/**
 * 根据句式模板生成文本（逻辑级别1-5）
 * @param {Object} options - 生成选项
 * @returns {string} - 生成的文本
 */
const generateStructuredText = (options) => {
  const { length, language, logicLevel, includeWords = [], excludeWords = [] } = options;
  const wordsData = language === 'zh' ? zhWords : enWords;
  const patterns = sentencePatterns[language][`level${logicLevel}`];
  
  if (!patterns || patterns.length === 0) {
    return generateRandomText(options); // 如果没有对应级别的模板，回退到随机生成
  }
  
  let result = '';
  let currentLength = 0;
  const targetLength = length;
  
  // 确保包含指定的词汇
  let remainingIncludeWords = [...includeWords];
  
  // 记录已使用的词汇，避免重复使用排除词
  const usedWords = new Set(excludeWords);
  
  // 设置最大迭代次数，防止无限循环
  const maxIterations = Math.min(targetLength * 2, 10000);
  let iterations = 0;
  
  while (currentLength < targetLength && iterations < maxIterations) {
    iterations++;
    
    // 随机选择一个句式模板
    const pattern = getRandomElement(patterns);
    
    // 解析模板，替换词性标记
    let sentence = pattern;
    const posMatches = pattern.match(/\[([^\]]+)\]/g) || [];
    
    // 防止过多的词性替换导致性能问题
    const maxReplacements = Math.min(posMatches.length, 50);
    
    for (let i = 0; i < maxReplacements; i++) {
      const match = posMatches[i];
      if (!match) continue;
      
      const pos = match.slice(1, -1); // 去掉方括号，获取词性
      let word;
      
      // 如果还有必须包含的词，且词性匹配，优先使用
      if (remainingIncludeWords.length > 0 && Math.random() > 0.7) {
        // 尝试找到匹配词性的包含词
        const wordIndex = remainingIncludeWords.findIndex(w => {
          // 简化处理，假设所有词都可以匹配
          return true;
        });
        
        if (wordIndex >= 0) {
          word = remainingIncludeWords.splice(wordIndex, 1)[0];
        } else {
          word = getRandomWord(wordsData, pos);
          // 确保不使用排除的词，但限制尝试次数
          let attempts = 0;
          while (usedWords.has(word) && attempts < 10) {
            word = getRandomWord(wordsData, pos);
            attempts++;
          }
        }
      } else {
        word = getRandomWord(wordsData, pos);
        // 确保不使用排除的词，但限制尝试次数
        let attempts = 0;
        while (usedWords.has(word) && attempts < 10) {
          word = getRandomWord(wordsData, pos);
          attempts++;
        }
      }
      
      usedWords.add(word);
      sentence = sentence.replace(match, word);
    }
    
    // 添加生成的句子
    if (language === 'en' && result && !result.endsWith(' ')) {
      result += ' ';
    }
    result += sentence;
    
    currentLength = result.length;
  }
  
  // 裁剪到目标长度附近
  if (result.length > targetLength + 50) {
    // 找到最后一个完整句子的结束位置
    const endPunctuation = language === 'en' ? /[.!?]/ : /[。！？]/;
    let cutIndex = targetLength;
    
    while (cutIndex < result.length && !endPunctuation.test(result[cutIndex])) {
      cutIndex++;
    }
    
    if (cutIndex < result.length) {
      result = result.substring(0, cutIndex + 1);
    } else {
      result = result.substring(0, targetLength);
      // 添加结束标点
      const endMark = language === 'en' ? '.' : '。';
      if (!endPunctuation.test(result[result.length - 1])) {
        result += endMark;
      }
    }
  }
  
  // 验证是否包含所有必须包含的词，但限制处理的词数量
  const maxIncludeWordsToProcess = Math.min(includeWords.length, 20);
  for (let i = 0; i < maxIncludeWordsToProcess; i++) {
    const word = includeWords[i];
    if (!result.includes(word) && !excludeWords.includes(word)) {
      // 如果缺少必须包含的词，尝试插入
      const insertPosition = Math.floor(Math.random() * result.length);
      const prefix = result.substring(0, insertPosition);
      const suffix = result.substring(insertPosition);
      
      if (language === 'en') {
        result = `${prefix} ${word} ${suffix}`;
      } else {
        result = `${prefix}${word}${suffix}`;
      }
    }
  }
  
  return result;
};

/**
 * 生成随机文本
 * @param {Object} options - 生成选项
 * @param {number} options.length - 文本长度
 * @param {string} options.language - 语言 ('en' 或 'zh')
 * @param {number} options.logicLevel - 逻辑级别 (0-5)
 * @param {Array} options.includeWords - 必须包含的词汇
 * @param {Array} options.excludeWords - 必须排除的词汇
 * @returns {string} - 生成的文本
 */
const generate = (options) => {
  const { logicLevel = 0 } = options;
  
  // 根据逻辑级别选择生成方法
  if (logicLevel === 0) {
    return generateRandomText(options);
  } else {
    return generateStructuredText(options);
  }
};

module.exports = {
  generate
}