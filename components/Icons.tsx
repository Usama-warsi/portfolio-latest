import {
  siCloudflare,
  siCpanel,
  siDocker,
  siFlutter,
  siFacebook,
  siGit,
  siGooglecloud,
  siInstagram,
  siLaravel,
  siMysql,
  siN8n,
  siNextdotjs,
  siNginx,
  siPhp,
  siPython,
  siReact,
  siShopify,
  siWhatsapp,
  siWoocommerce,
  siWordpress,
  type SimpleIcon,
} from "simple-icons";

const TECH: Record<string, SimpleIcon> = {
  PHP: siPhp,
  Laravel: siLaravel,
  WordPress: siWordpress,
  Shopify: siShopify,
  React: siReact,
  "Next.js": siNextdotjs,
  Python: siPython,
  MySQL: siMysql,
  Docker: siDocker,
  "Google Cloud": siGooglecloud,
  Nginx: siNginx,
  cPanel: siCpanel,
  Git: siGit,
  WooCommerce: siWoocommerce,
  Flutter: siFlutter,
  Cloudflare: siCloudflare,
  n8n: siN8n,
};

function Brand({ icon, size = 26 }: { icon: SimpleIcon; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={`#${icon.hex}`} aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}

/** Logo for a technology name used in lib/content.ts. */
export function TechLogo({ name, size = 26 }: { name: string; size?: number }) {
  if (name === "AWS") {
    // not in simple-icons: the wordmark with its smile
    return (
      <svg viewBox="0 0 40 24" width={size * 1.4} height={size} aria-hidden="true">
        <text x="20" y="13" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="12" fill="#232F3E">
          aws
        </text>
        <path d="M8 17c7 4 17 4 24 0" stroke="#FF9900" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M29 15.2l3.4 1.6-1.6 3.2" stroke="#FF9900" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  const icon = TECH[name];
  return icon ? <Brand icon={icon} size={size} /> : null;
}

export function LinkedInIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path
        fill="#fff"
        d="M7.1 9.6h2.6V18H7.1zM8.4 5.6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11.3 9.6h2.5v1.2c.4-.7 1.3-1.4 2.6-1.4 2.7 0 3.2 1.8 3.2 4.1V18H17v-4c0-1 0-2.2-1.4-2.2s-1.6 1-1.6 2.1V18h-2.6z"
      />
    </svg>
  );
}

export const SocialIcon = ({ label, size = 20 }: { label: string; size?: number }) =>
  label === "LinkedIn" ? (
    <LinkedInIcon size={size} />
  ) : label === "Facebook" ? (
    <Brand icon={siFacebook} size={size} />
  ) : label === "Instagram" ? (
    <Brand icon={siInstagram} size={size} />
  ) : null;

export const WhatsAppIcon = ({ size = 20 }: { size?: number }) => <Brand icon={siWhatsapp} size={size} />;
