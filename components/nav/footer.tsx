import Link from 'next/link'
import { CopyrightYear } from '@/components/copyright-year'
import { COMPANY, COMPANY_LOCATION, SUPPORT_EMAIL } from '@/lib/site'

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-zinc-950">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/#tools" className="hover:text-foreground">
                  Tools
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-foreground">
                  Templates
                </Link>
              </li>
              <li>
                <Link href="/#analytics" className="hover:text-foreground">
                  Analytics
                </Link>
              </li>
              <li>
                <Link href="/free-tools" className="hover:text-foreground">
                  Free tools
                </Link>
              </li>
              <li>
                <Link href="/free-templates" className="hover:text-foreground">
                  Free templates
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-foreground">
                  Guides
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-foreground">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4">Resources</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/templates" className="hover:text-foreground">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/templates" className="hover:text-foreground">
                  Tutorials
                </Link>
              </li>
              <li>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-foreground">
                  Support
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground">
                  About
                </Link>
              </li>
              <li>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-foreground">
                  Support
                </a>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-foreground">
                  Refund policy
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold">SaaS Nation</h3>
            <p className="mb-4 text-[10px] font-medium uppercase tracking-wider text-zinc-400" data-logo-subtitle>Software as a Service</p>
            <p className="text-sm text-muted-foreground">
              Simple online software tools (software as a service) for small business, coaches and creators: invoices, proposals, booking, forms, a client list, an email list, digital downloads and more. Support: <a href={`mailto:${SUPPORT_EMAIL}`} className="underline break-all hover:text-foreground">{SUPPORT_EMAIL}</a>
            </p>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          © <CopyrightYear /> SaaS Nation, software as a service, by {COMPANY}, {COMPANY_LOCATION}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
