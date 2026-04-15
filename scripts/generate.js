#!/usr/bin/env node

/**
 * 人物关系图谱生成器
 * 从文档提取人物关系并生成可视化图谱
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SKILL_DIR = path.join(process.env.HOME || process.env.USERPROFILE, '.claude/skills/relationship-diagram');

// 样式映射
const STYLE_MAP = {
    business: { css: 'business.css', name: '商务' },
    gufeng: { css: 'gufeng.css', name: '古风' },
    tech: { css: 'tech.css', name: '科技' },
    handdrawn: { css: 'handdrawn.css', name: '手绘' }
};

// 模板映射
const TEMPLATE_MAP = {
    '9:16': 'vertical-9-16.html',
    '16:9': 'horizontal-16-9.html',
    '1:1': 'square-1-1.html'
};

/**
 * 读取样式CSS
 */
function loadStyle(styleName) {
    const styleFile = path.join(SKILL_DIR, 'styles', STYLE_MAP[styleName]?.css || 'business.css');
    return fs.readFileSync(styleFile, 'utf-8');
}

/**
 * 读取HTML模板
 */
function loadTemplate(aspectRatio) {
    const templateFile = path.join(SKILL_DIR, 'templates', TEMPLATE_MAP[aspectRatio] || 'vertical-9-16.html');
    return fs.readFileSync(templateFile, 'utf-8');
}

/**
 * 生成节点HTML
 */
function generateNodesHTML(characters) {
    return characters.map(char => {
        const smallText = char.relation ? `<small>${char.relation}</small>` : '';
        return `<div class="node node-${char.category}" style="left: ${char.x}%; top: ${char.y}%;">${char.name}<br/>${smallText}</div>`;
    }).join('\n            ');
}

/**
 * 生成连接JSON
 */
function generateConnectionsJSON(connections) {
    return JSON.stringify(connections, null, 4);
}

/**
 * 生成HTML文件
 */
function generateHTML(options) {
    const {
        title,
        subtitle,
        characters,
        connections,
        aspectRatio = '9:16',
        style = 'business',
        outputPath
    } = options;

    // 加载样式和模板
    const styleCSS = loadStyle(style);
    const template = loadTemplate(aspectRatio);

    // 提取背景样式
    const bgMatch = styleCSS.match(/\.diagram-bg\s*\{([^}]+)\}/);
    const diagramBgStyle = bgMatch ? bgMatch[1].trim() : 'background: #fafbfc;';

    // 提取节点基础样式
    const nodeBaseMatch = styleCSS.match(/\.node\s*\{[^}]*transform:[^}]+\}/);
    const nodeBaseStyle = '';

    // 生成节点HTML
    const nodesHTML = generateNodesHTML(characters);
    const connectionsJSON = generateConnectionsJSON(connections);

    // 替换模板变量
    let html = template
        .replace('{{TITLE}}', title)
        .replace('{{SUBTITLE}}', subtitle)
        .replace('{{STYLE_CSS}}', styleCSS)
        .replace('{{DIAGRAM_BG_STYLE}}', diagramBgStyle)
        .replace('{{NODE_BASE_STYLE}}', nodeBaseStyle)
        .replace('{{NODES_HTML}}', nodesHTML)
        .replace('{{CONNECTIONS_JSON}}', connectionsJSON);

    // 写入文件
    fs.writeFileSync(outputPath, html);
    console.log(`HTML已生成: ${outputPath}`);

    return outputPath;
}

/**
 * 生成PNG截图
 */
async function generatePNG(htmlPath, outputPath) {
    try {
        // 检查playwright是否安装
        const screenshotScript = `
const { chromium } = require('playwright');
(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('file://${htmlPath}', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    const diagram = await page.$('.diagram-container');
    await diagram.screenshot({ path: '${outputPath}', type: 'png' });
    await browser.close();
    console.log('PNG已生成: ${outputPath}');
})();
`;
        const tempScript = htmlPath.replace('.html', '_screenshot.js');
        fs.writeFileSync(tempScript, screenshotScript);

        execSync(`node "${tempScript}"`, { stdio: 'inherit', cwd: process.cwd() });

        // 清理临时脚本
        fs.unlinkSync(tempScript);

        return outputPath;
    } catch (error) {
        console.error('生成PNG失败:', error.message);
        console.log('提示: 请运行 npm install playwright');
        return null;
    }
}

/**
 * 生成PDF
 */
async function generatePDF(htmlPath, outputPath) {
    try {
        const pdfScript = `
const { chromium } = require('playwright');
(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('file://${htmlPath}', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.pdf({
        path: '${outputPath}',
        format: 'A4',
        landscape: true,
        printBackground: true
    });
    await browser.close();
    console.log('PDF已生成: ${outputPath}');
})();
`;
        const tempScript = htmlPath.replace('.html', '_pdf.js');
        fs.writeFileSync(tempScript, pdfScript);

        execSync(`node "${tempScript}"`, { stdio: 'inherit', cwd: process.cwd() });

        // 清理临时脚本
        fs.unlinkSync(tempScript);

        return outputPath;
    } catch (error) {
        console.error('生成PDF失败:', error.message);
        return null;
    }
}

/**
 * 主函数 - 从JSON数据生成图谱
 */
async function generateFromJSON(jsonPath, options = {}) {
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

    const outputDir = options.outputDir || process.cwd();
    const baseName = options.baseName || 'relationship-diagram';
    const outputs = [];

    // 生成HTML
    if (!options.formats || options.formats.includes('html')) {
        const htmlPath = path.join(outputDir, `${baseName}.html`);
        generateHTML({
            title: data.title || '人物关系图谱',
            subtitle: data.subtitle || '',
            characters: data.characters,
            connections: data.connections,
            aspectRatio: options.aspectRatio || '9:16',
            style: options.style || 'business',
            outputPath: htmlPath
        });
        outputs.push(htmlPath);
    }

    // 生成PNG
    if (!options.formats || options.formats.includes('png')) {
        const htmlPath = path.join(outputDir, `${baseName}.html`);
        const pngPath = path.join(outputDir, `${baseName}.png`);
        await generatePNG(htmlPath, pngPath);
        outputs.push(pngPath);
    }

    // 生成PDF
    if (options.formats && options.formats.includes('pdf')) {
        const htmlPath = path.join(outputDir, `${baseName}.html`);
        const pdfPath = path.join(outputDir, `${baseName}.pdf`);
        await generatePDF(htmlPath, pdfPath);
        outputs.push(pdfPath);
    }

    return outputs;
}

// CLI入口
if (require.main === module) {
    const args = process.argv.slice(2);

    if (args.length < 1) {
        console.log(`
使用方法:
  node generate.js <data.json> [options]

选项:
  --aspect, -a      画布比例 (9:16, 16:9, 1:1) 默认: 9:16
  --style, -s       配色风格 (business, gufeng, tech, handdrawn) 默认: business
  --output, -o      输出目录 默认: 当前目录
  --name, -n        输出文件名 默认: relationship-diagram
  --formats, -f     输出格式 (html,png,pdf) 默认: html,png

示例:
  node generate.js zeng-data.json --aspect 9:16 --style business --formats html,png,pdf
`);
        process.exit(0);
    }

    const jsonPath = args[0];
    const options = {
        aspectRatio: '9:16',
        style: 'business',
        outputDir: process.cwd(),
        baseName: 'relationship-diagram',
        formats: ['html', 'png']
    };

    // 解析参数
    for (let i = 1; i < args.length; i++) {
        switch (args[i]) {
            case '--aspect':
            case '-a':
                options.aspectRatio = args[++i];
                break;
            case '--style':
            case '-s':
                options.style = args[++i];
                break;
            case '--output':
            case '-o':
                options.outputDir = args[++i];
                break;
            case '--name':
            case '-n':
                options.baseName = args[++i];
                break;
            case '--formats':
            case '-f':
                options.formats = args[++i].split(',');
                break;
        }
    }

    generateFromJSON(jsonPath, options)
        .then(outputs => {
            console.log('\n生成完成:');
            outputs.forEach(f => console.log('  - ' + f));
        })
        .catch(err => {
            console.error('生成失败:', err);
            process.exit(1);
        });
}

module.exports = { generateFromJSON, generateHTML, generatePNG, generatePDF };
