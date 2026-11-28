# 科普课堂的家庭身份授权与现场交接

本地联调使用 Node.js 22 和 npm，依赖均来自运行时标准库。所有资料由合成的登记、时点和来路组成，凭据只用于本机联调。

运行 `npm ci --offline --no-audit --no-fund` 确认锁定依赖，`npm test` 校核资料接口和参与方样例。运行 `npm run fixture` 启动资料服务，默认监听 127.0.0.1:4176，可用 PARTNER_PORT 改端口。资料端仅供本地联调。

GET /__partner 返回当前资料时点、UTC 时钟和可用时点。POST /__partner/scene 接收含字符串 scene 的 JSON，切换后开始的请求从新资料读取。可用时点为 classDay、pickup、restricted、disconnected、selfConsent。同一进程复制或切换资料不会替业务接入方保管状态。fixtures/partner.json 包含源数据与接口应答。

## 家庭关系与课堂排班
GET /family/assertions 提供以独立主体签发的本地身份凭据。class-registry 只负责查阅或代签事实，welfare-desk 负责接送关系及接送所需人数。组合键为儿童、成年人、用途和关系来源。有效区间依 effective 含端点、until 不含端点。该范围较晚生效的权威条目覆盖早期记录。
GET /family/students 给出资料由本人同意的生效时刻 selfConsentAt。课堂排班确定可交班的教师、班次、学员及接送时间段。关系来源断开时返回 503，排班本身不能证明某位成年人仍可接走。
