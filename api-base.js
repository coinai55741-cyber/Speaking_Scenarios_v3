/* 後端網址只寫在這裡：正式站和預覽站連自己的 /api；本機預覽沒有後端，改連正式站 */
window.HK_API_BASE=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?"https://speaking-scenarios-v3.vercel.app":location.origin;
