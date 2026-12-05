-- Remove the explicitly retired catalog templates.
-- Preserve any template still referenced by an existing invitation.
DELETE FROM wedding_templates t
WHERE t.source = 'CINELOVE'
  AND t.original_slug IN (
    'thiep-cuoi-135',
    'thiep-ky-yeu-1',
    'thiep-ky-yeu-2',
    'thiep-sinh-nhat-01',
    'thiep-sinh-nhat-02',
    'thiep-sinh-nhat-03',
    'thiep-sinh-nhat-04',
    'thiep-sinh-nhat-05',
    'thiep-sinh-nhat-06',
    'thiep-sinh-nhat-07',
    'thiep-sinh-nhat-08',
    'thiep-sinh-nhat-09',
    'thiep-sinh-nhat-10',
    'thiep-tan-gia-1',
    'thiep-tan-gia-2',
    'thiep-tat-nien-1',
    'thiep-tat-nien-2',
    'thiep-tat-nien-3',
    'thiep-tat-nien-4',
    'thiep-tat-nien-5',
    'thiep-tat-nien-6',
    'thiep-tot-nghiep-1',
    'thiep-tot-nghiep-2',
    'thiep-tot-nghiep-3',
    'thiep-tot-nghiep-4',
    'thiep-tot-nghiep-6',
    'thiep-tot-nghiep-7',
    'thiep-tot-nghiep-8',
    'thiep-trung-thu-1',
    'thiep-trung-thu-2',
    'thiep-valentine-1'
  )
  AND NOT EXISTS (
    SELECT 1 FROM wedding_invitations i WHERE i.template_id = t.id
  );
