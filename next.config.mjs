/** @type {import('next').NextConfig} */
const canonical='barbearia-app-preview-mateus-projects-4fb9ed17.vercel.app';
const previewHost=process.env.VERCEL_URL;
const nextConfig={async redirects(){
 // The staging API has an explicit CORS allowlist. Route the deployment-specific
 // URL to the stable staging origin; never redirect production or tenant domains.
 if(!['test','preview'].includes(process.env.NEXT_PUBLIC_APP_ENV)||!previewHost||previewHost===canonical||!/^barbearia-app-preview-[a-z0-9-]+-mateus-projects-4fb9ed17\\.vercel\\.app$/.test(previewHost))return [];
 return [{source:'/:path*',has:[{type:'host',value:previewHost.replace(/\\./g,'\\\\.')}],destination:'https://'+canonical+'/:path*',permanent:false}];
}};
export default nextConfig;
