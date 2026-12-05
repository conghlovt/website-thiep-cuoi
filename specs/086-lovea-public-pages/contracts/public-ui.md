# Public UI contract

Routes: /, /ve-lovea, /mau-thiep, /bang-gia, /ho-tro, /dang-nhap, /dang-ky. Keep /huong-dan, /phap-ly, /pages, /editor-template/:id and /template/:slug/preview.

Login POST /api/v1/auth/login {email,password}; register POST /api/v1/auth/register {email,password,fullName}; existing envelope data {token,user}. Success → /pages. Failed response remains on form with useful message and retry. Provider controls disabled until real configuration exists. Legal links use /phap-ly. Session event lovea-session-change refreshes header. Logout uses authService.logout.

Preview uses selected originalSlug, select uses selected.id with existing handler. Prices and comparison fields from shared services, no duplicated price literals. Contact support via existing guide content only until verified external contact provided.
