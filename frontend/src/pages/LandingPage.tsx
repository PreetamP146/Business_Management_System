import { Link } from 'react-router-dom';
import { ArrowRight, Banknote, FolderOpen, Landmark, PiggyBank, ReceiptText, TrendingUp } from 'lucide-react';
import { Logo, LogoMark } from '../components/Logo';
import { bizMeta } from '../lib/business';

const businesses = [
  { kind: 'fish_farm', name: 'Sarada Fish Farm' },
  { kind: 'chicken_farm', name: 'Sarada Chicken Farm' },
  { kind: 'rice_mill', name: 'Raghunath Rice Mill' },
  { kind: 'tractors', name: 'Raghunath Tractors' },
];

const features = [
  { icon: <TrendingUp size={20} />, t: 'Profit & Loss, automatically', d: 'Built live from your invoices — per business or for the whole group.' },
  { icon: <ReceiptText size={20} />, t: 'Sales & purchase invoices', d: 'GST-aware invoices with auto numbering and payment tracking.' },
  { icon: <PiggyBank size={20} />, t: 'Investments', d: 'Record every rupee of capital and see the return it earns.' },
  { icon: <Landmark size={20} />, t: 'Loans', d: 'Principal, interest and outstanding balance for every loan.' },
  { icon: <Banknote size={20} />, t: 'Government schemes', d: 'Sanctioned versus received subsidy money, tranche by tranche.' },
  { icon: <FolderOpen size={20} />, t: 'Document vault', d: 'Licences, agreements and bills in one place, with expiry alerts.' },
];

export function LandingPage({ signedIn }: { signedIn: boolean }) {
  return (
    <div>
      <section className="site-hero">
        <div className="site-hero-emblem" aria-hidden><LogoMark size={560} /></div>
        <div className="site-nav">
          <Logo tone="light" size={46} />
          <Link to={signedIn ? '/app/dashboard' : '/login'} className="btn btn-gold">{signedIn ? 'Open dashboard' : 'Owner sign in'} <ArrowRight size={16} /></Link>
        </div>
        <div className="site-hero-inner">
          <div className="eyebrow">Farms · Mills · Machines</div>
          <h1>Rooted in the land. <em>Built to grow.</em></h1>
          <p>Maharana Group brings together four enterprises — fish and poultry farming, rice milling and tractors — under one name, one standard and one set of books.</p>
          <div className="site-hero-actions">
            <a href="#businesses" className="btn btn-gold">Our businesses</a>
            <Link to={signedIn ? '/app/dashboard' : '/login'} className="btn btn-ghost" style={{ color: '#faf7ef', borderColor: 'rgba(250,247,239,.35)' }}>Management system</Link>
          </div>
        </div>
      </section>

      <section className="section" id="businesses">
        <div className="section-inner">
          <div className="eyebrow" style={{ color: 'var(--gold-600)' }}>The Group</div>
          <h2>Four businesses, one family.</h2>
          <p className="lead">Each unit runs on its own, and all of them report into the same books.</p>
          <div className="biz-cards">
            {businesses.map((b) => (
              <article key={b.kind} className="biz-card" style={{ ['--accent' as string]: bizMeta[b.kind].accent }}>
                <div className="ico">{bizMeta[b.kind].icon(26)}</div>
                <h3>{b.name}</h3>
                <p>{bizMeta[b.kind].blurb}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#f3eedd' }}>
        <div className="section-inner">
          <div className="eyebrow" style={{ color: 'var(--gold-600)' }}>Management system</div>
          <h2>Everything the group needs to know, in one place.</h2>
          <div className="features">
            {features.map((f) => (
              <div className="feature" key={f.t}>
                <div className="ico">{f.icon}</div>
                <div><h4>{f.t}</h4><p>{f.d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-foot">
        <Logo tone="light" size={34} />
        <span>© {new Date().getFullYear()} Maharana Group. All rights reserved.</span>
      </footer>
    </div>
  );
}
