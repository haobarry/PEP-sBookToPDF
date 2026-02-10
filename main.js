// ==UserScript==
// @name         人教社的教材转PDF助手
// @namespace    http://tampermonkey.net/
// @version      0.4
// @description  获取规律图片并合成PDF下载
// @author       Barry
// @license      MIT
// @match        *://*.pep.com.cn/*
// @connect      *
// @require      https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js
// ==/UserScript==

(function () {
  'use strict';

  // 辅助函数：延迟执行
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  async function fetchImage(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`下载失败: ${url}`);
    return await response.blob();
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      //img.crossOrigin = 'Anonymous'; // This is important to avoid cross-origin issues
      img.onload = function () {
        resolve(img);
      };
      img.onerror = reject;
      img.src = url;
    });
  }


  // 主功能按钮
  const btn = document.createElement('button');
  btn.innerHTML = '转换 生成 PDF 下载';
  btn.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;padding:10px;background:#e74c3c;color:#fff;border:none;border-radius:5px;cursor:pointer;';
  document.body.appendChild(btn);




  btn.onclick = async function () {
    const baseUrl = "https://book.pep.com.cn/1312001202251/files/mobile/";
    const aaa = document.getElementById('currentPageIndexTextField')
    if (!aaa) {
      alert('未找到页面元素');
      return;
    }
    const totalPages = aaa.value.split('/')[1];
    const imageUrls = []; // 这里放你之前调试好的获取链接逻辑

    for (let i = 1; i <= totalPages; i++) {
      const imgUrl = `${baseUrl}${i}.jpg?260123090303`;
      imageUrls.push(imgUrl);
    }

    if (imageUrls.length === 0) return alert("未找到图片链接！");
    const { jsPDF } = window.jspdf;

    btn.disabled = true;
    let pdf = null;

    for (let i = 0; i < imageUrls.length; i++) {
      btn.innerHTML = `正在转换: ${i + 1}/${imageUrls.length}`;
      try {
        // 等待图片加载完成并获取 img 对象
        const img = await loadImage(imageUrls[i]);

        // --- 改进 2: 动态设置 PDF 页面尺寸 ---
        // 使用图片原始宽高，单位使用 'px' 以防变形
        const width = img.width;
        const height = img.height;

        if (i === 0) {
          // 第一页初始化 PDF 尺寸
          pdf = new jsPDF({
            orientation: width > height ? 'l' : 'p',
            unit: 'px',
            format: [width, height]
          });
        } else {
          // 后续页根据图片大小添加新页面
          pdf.addPage([width, height], width > height ? 'l' : 'p');
        }

        // 将图片绘制到当前页
        pdf.addImage(img, 'JPEG', 0, 0, width, height);

        await sleep(1000);
      } catch (err) {
        console.error(err);
      }
    }

    try {
      if (pdf) {
        btn.innerHTML = '正在保存...';
        pdf.save("download.pdf");
        btn.innerHTML = '下载完成';
      }
      btn.disabled = false;

    } catch (error) {
      console.log(`error`, error)
    }
  };
})();
