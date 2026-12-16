# Data Model: Quản lý thiệp của tôi

## Dashboard invitation

Existing `DashboardInvitation` view model assembled from either:

- An authenticated, owner-scoped `WeddingInvitationDto` plus optional local editor snapshot.
- A device-only `LoveaPageRecord` without a server record.

Fields used: stable dashboard key, title, couple names, event date, status, thumbnail, local editor record, optional server DTO, and optional public URL. A public URL is valid only for a server invitation currently published with a server slug, or the existing explicitly published device draft route. UI must label device-only records and avoid account-level mutations for them.

## Guest

Existing guest service record scoped by the selected server invitation ID. Guest link operations use the service-generated token URL; tokens are not logged or exposed in analytics. Guest data is unavailable for device-only drafts until an account invitation exists.

## RSVP / wish response

Existing account response with `invitationId`, response ID, respondent name, attendance, attendee count, wish message, and timestamp. Detail views filter by the selected invitation ID; only server-loaded values are counted.

## Detail state

Selected invitation is resolved by exact key from `useDashboardData`'s current owner-scoped list. Tabs are `share`, `guests`, `responses`, `settings`; selected tab is encoded in `?tab=` with `share` as the default. Unknown invitation keys render a not-found state and return link. Unknown tab values resolve to `share`.

## State transitions

- Draft -> published only through the existing publish flow and server validation.
- Published -> unpublished only through the existing unpublish flow and server revision.
- Any account invitation -> deleted only after a user confirmation and successful owner API response.
- Device draft -> duplicate only through existing local editor clone semantics, if the editor record is available.
- Guest mutations -> service API response; local UI refreshes only after confirmed success.
