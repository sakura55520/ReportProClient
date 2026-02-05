export function getUrlToken() {
  const urlParams = new URLSearchParams(window.location.search)
  const param1 = urlParams.get('loginInfo') // 获取名为param1的参数值
  if (!param1) return null
  const sourceData = JSON.parse(decodeURIComponent(window.atob(param1)));
  return sourceData['Admin-Token']
}

export function setUrlToken() {
  const urlParams = new URLSearchParams(window.location.search);
  const param1 = urlParams.get('loginInfo'); // 获取名为param1的参数值
  if (param1) {
    const sourceData = JSON.parse(decodeURIComponent(window.atob(param1)));
    console.log('sourceData', sourceData);
    const keys = Object.keys(sourceData);
    keys.forEach(el => {
      sessionStorage.setItem(el, sourceData[el]);
    });
    // wsCache.set('REFRESH_TOKEN', sourceData['Admin-Token'])
    // wsCache.set('ACCESS_TOKEN', sourceData['Admin-Token'])
    // sessionStorage.setItem('Admin-Token', sourceData.token)
    // sessionStorage.setItem('className', sourceData.className)
    // sessionStorage.setItem('classNo', sourceData.classNo)
    // sessionStorage.setItem('realName', sourceData.realName)
    // sessionStorage.setItem('userId', sourceData.userId)
    // sessionStorage.setItem('userName', sourceData.userName)
    // sessionStorage.setItem('userWorkNo', sourceData.userWorkNo)

    // const newUrl = window.location.origin + window.location.pathname
    // window.history.replaceState({}, document.title, newUrl)
  }
}
export function resetUrlCache() {
  sessionStorage.removeItem('Admin-Token');
  sessionStorage.removeItem('userId');
  sessionStorage.removeItem('userName');
  // const newUrl = window.location.origin + window.location.pathname
  // window.history.replaceState({}, document.title, newUrl)
}
