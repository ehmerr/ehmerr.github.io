// Tech logos (from the simple-icons package, CC0) and a few plain line icons drawn for this site.
import {
  siArgo, siCloudflare, siDocker, siGithub, siGitlab, siGnubash, siGooglebigquery, siGooglecloud, siGrafana,
  siHelm, siKubernetes, siLinux, siNginx, siNvidia, siOpentelemetry, siPostgresql, siPrometheus, siPython, siTerraform,
} from 'simple-icons';

// The names content.yaml › about › stack › icon can use.
const BRANDS = {
  argo: siArgo, bash: siGnubash, bigquery: siGooglebigquery, cloudflare: siCloudflare, docker: siDocker,
  github: siGithub, gitlab: siGitlab, googlecloud: siGooglecloud, grafana: siGrafana, helm: siHelm,
  kubernetes: siKubernetes, linux: siLinux, nginx: siNginx, nvidia: siNvidia, opentelemetry: siOpentelemetry,
  postgresql: siPostgresql, prometheus: siPrometheus, python: siPython, terraform: siTerraform,
};

export function BrandIcon({ name, label, size = 28 }) {
  const icon = BRANDS[name];
  if (!icon) {
    const initials = String(label || name || '?').split(/[\s/&-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('');
    return <span className="brand-fallback" aria-hidden="true">{initials}</span>;
  }
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path d={icon.path} fill="currentColor" />
    </svg>
  );
}

// Line icons: 24×24, 1.8 stroke, currentColor.
const LINE = {
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></>,
  phone: <path d="M6.6 3.5h2.6l1.6 4.3-2.1 1.4a11.5 11.5 0 0 0 6.1 6.1l1.4-2.1 4.3 1.6v2.6a2.1 2.1 0 0 1-2.3 2.1A16.8 16.8 0 0 1 4.5 5.8a2.1 2.1 0 0 1 2.1-2.3Z" />,
  pin: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  arrow: <path d="M7 17 17 7M8 7h9v9" />,
  up: <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />,
  down: <path d="M12 5v14M5.5 12.5 12 19l6.5-6.5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  file: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
};

export function Icon({ name, size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {LINE[name]}
    </svg>
  );
}

// GitHub from simple-icons; LinkedIn's mark isn't in simple-icons, so this is a plain "in" tile.
export function GithubIcon({ size = 20 }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false"><path d={siGithub.path} fill="currentColor" /></svg>;
}

export function LinkedinIcon({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor" />
      <g fill="var(--bg, #020b0d)">
        <rect x="6" y="10" width="2.6" height="8" rx=".4" />
        <circle cx="7.3" cy="6.9" r="1.6" />
        <path d="M10.6 10h2.5v1.2c.5-.8 1.5-1.4 2.8-1.4 2.1 0 3.1 1.3 3.1 3.7V18h-2.6v-4.1c0-1.2-.4-1.9-1.4-1.9s-1.8.7-1.8 2V18h-2.6Z" />
      </g>
    </svg>
  );
}
