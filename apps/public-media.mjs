// This list gates both Worker routing and the upload directory. Keep the full
// historical manifest offline for provenance and recovery.
export const sharedFonts=['dm.woff2','dm-license.txt'];
export const publicMedia={
  agency:[...sharedFonts,'agency.webp','preview-agency.jpg','kq-fivem-896.webp','kq-redm-896.webp',
    'sv-ai-project.webp','sv-ai-scope.webp','sv-server-repair.webp','sv-server-scope.webp','sv-deploy.webp','sv-deploy-steps.webp','sv-deploy-scope.webp','sv-n8n.webp','sv-n8n-scope.webp','sv-n8n-repair.webp'],docs:[...sharedFonts,'preview-docs.jpg'],
  support:[...sharedFonts,'preview-support.jpg'],
  store:[...sharedFonts,'drive.woff2','drive-license.txt','preview-store.jpg']
};
