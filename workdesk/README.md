# 工作台

个人工作台 PWA。第一个模块是求职：应届生开发职位，按离家距离、远程/hybrid、华语环境、薪资、公司评价排序。

- 程序：`index.html`、`app.css`、`js/app.js`、`sw.js`
- 职位资料：`data/jobs.json`（由 Claude 搜索后更新）
- 标记、备注、设置只存在手机浏览器的 localStorage，不会上传。

更新资料后要把 `sw.js` 里的 `VERSION` 加一，手机才会拿到新的程序文件（资料文件每次打开都会先上网拿最新的）。
