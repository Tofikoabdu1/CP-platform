import Link from 'next/link';
import Image from 'next/image';

interface PublicFooterProps {
  showAdminLink?: boolean;
}

export function PublicFooter({ showAdminLink = true }: PublicFooterProps) {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-low">
      <div className="max-w-6xl mx-auto px-gutter-lg py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <Image
              src="/csec-logo.png"
              alt="CSEC ASTU"
              width={60}
              height={40}
              className="h-10 w-auto object-contain shrink-0"
            />
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            Computer Science &amp; Engineering Club • Adama Science and
            Technology University, Ethiopia
          </p>
          <p className="font-code text-code-sm text-primary mt-1">
            &gt; exit 0
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-lg">
          <a
            href="https://t.me/csec_astu"
            target="_blank"
            rel="noopener noreferrer"
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors"
          >
            Telegram
          </a>
          <a
            href="https://github.com/csec-astu"
            target="_blank"
            rel="noopener noreferrer"
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://linkedin.com/company/csec-astu"
            target="_blank"
            rel="noopener noreferrer"
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors"
          >
            LinkedIn
          </a>
          {showAdminLink && (
            <>
              <Link
                href="/mentor/login"
                className="font-code text-code-sm text-on-surface-variant hover:text-primary transition-colors"
              >
                Mentor
              </Link>
              <Link
                href="/admin/login"
                className="font-code text-code-sm text-on-surface-variant hover:text-primary transition-colors"
              >
                Admin
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
