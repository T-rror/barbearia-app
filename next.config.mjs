/** @type {import('next').NextConfig} */
const canonical='barbearia-app-preview-mateus-projects-4fb9ed17.vercel.app';
const previewHost=process.env.VERCEL_URL;
const nextConfig={async redirects(){
 // Use only the stable, explicitly permitted staging origin for the deployment-specific hostname.
 if(!['test','preview'].includes(process.env.NEXT_PUBLIC_APP_ENV)||!previewHost||previewHost===canonical||!previewHost.startsWith('barbearia-app-preview-')||!previewHost.endsWith('-mateus-projects-4fb9ed17.vercel.app'))return [];
 return [{source:'/:path*',has:[{type:'host',value:previewHost.replaceAll('.','[.]')}],destination:'https://'+canonical+'/:path*',permanent:false}];
}};
export default nextConfig;
