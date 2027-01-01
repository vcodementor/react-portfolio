/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // plain files, as before: any static host can serve them
  distDir: 'build', // the folder the host already publishes
};

export default nextConfig;
