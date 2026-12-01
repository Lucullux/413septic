import { useState, useMemo, useEffect } from 'react';

interface Contractor {
  name: string;
  slug: string;
  tier: 'free' | 'claimed' | 'featured';
  location: string;
  phone?: string | null;
  services: string[];
  townsServed: string[];
  emergencyService: boolean;
  multiSourceVerified: boolean;
  status: string;
  flagged: boolean;
  yearsInBusiness?: number | null;
  description?: string | null;
}

interface Props {
  contractors: Contractor[];
  towns: string[];
  serviceOptions: { slug: string; name: string }[];
}

const serviceLabels: Record<string, string> = {
  'septic-pumping': 'Pumping',
  'title-5-inspection': 'Title 5 Inspection',
  'perc-test': 'Perc Test',
  'system-replacement': 'System Replacement',
  'emergency-service': 'Emergency Service',
  'cesspool-conversion': 'Cesspool Conversion',
  'new-system-installation': 'New Installation',
  'septic-inspection': 'Inspection',
  'leach-field-repair': 'Leach Field Repair',
  'pump-replacement': 'Pump Replacement',
  'mound-system': 'Mound System',
  'ia-system-maintenance': 'I/A Maintenance',
  'effluent-filter-cleaning': 'Filter Cleaning',
  'baffle-repair': 'Baffle Repair',
  'distribution-box-repair': 'D-Box Repair',
  'tank-lid-riser-installation': 'Tank Lid/Riser',
  'pipe-repair': 'Pipe Repair',
  'bedroom-addition-compliance': 'Bedroom Addition',
  'adu-septic-compliance': 'ADU Compliance',
  'high-water-table-response': 'High Water Table',
  'line-jetting': 'Line Jetting',
  'septic-system-design': 'System Design',
};

function ContractorCard({ c }: { c: Contractor }) {
  const loc = c.location.includes(',') ? c.location : `${c.location}, MA`;
  const services = c.services.map(s => serviceLabels[s] ?? s);
  const notes = [
    c.emergencyService ? '24/7 emergency' : null,
    c.yearsInBusiness ? `${c.yearsInBusiness}+ years` : null,
  ].filter(Boolean);
  const warning = c.status === 'possibly-closed'
    ? 'May be closed. Call to confirm.'
    : c.flagged ? 'Not yet confirmed. Call to verify.' : null;

  return (
    <div style={{
      display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 24px',
      padding: '14px 16px', borderBottom: '1px solid #f2ebe0',
      borderLeft: c.tier === 'featured' ? '3px solid #ea6c0a' : '3px solid transparent',
    }}>
      <div style={{ flex: '1 1 250px', minWidth: 0 }}>
        <a href={`/directory/${c.slug}/`} style={{ fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 600, color: '#1f2937', textDecoration: 'none' }}>
          {c.name}
        </a>
        {c.tier === 'featured' && <span style={{ marginLeft: '8px', fontSize: '11px', fontWeight: 700, color: '#c45c08', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Featured</span>}
        {c.tier === 'claimed' && <span style={{ marginLeft: '8px', fontSize: '11px', fontWeight: 600, color: '#316d33', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Verified</span>}
        <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>
          {loc}{notes.length > 0 ? ` · ${notes.join(' · ')}` : ''}
        </div>
      </div>
      <div style={{ flex: '2 1 280px', fontSize: '13px', color: '#4b5563', lineHeight: 1.5 }}>
        {services.length > 0 ? services.join(', ') : 'Services not yet confirmed'}
        {warning && <div style={{ fontSize: '12px', color: '#92400e', marginTop: '3px' }}>{warning}</div>}
      </div>
      <div style={{ flex: '0 0 auto', marginLeft: 'auto', textAlign: 'right' }}>
        {c.phone
          ? <a href={`tel:${c.phone.replace(/\D/g, '')}`} style={{ fontSize: '15px', fontWeight: 600, color: '#28572a', textDecoration: 'none', whiteSpace: 'nowrap' }}>{c.phone}</a>
          : <a href={`/directory/${c.slug}/`} style={{ fontSize: '13px', fontWeight: 600, color: '#28572a' }}>Request a quote</a>}
        <div><a href={`/directory/${c.slug}/`} style={{ fontSize: '12px', color: '#6b7280' }}>Details</a></div>
      </div>
    </div>
  );
}

export default function DirectoryFilter({ contractors, towns, serviceOptions }: Props) {
  const [townFilter, setTownFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [search, setSearch] = useState('');

  // Let other pages link straight to a filtered view, e.g. /directory/?town=conway&service=perc-test
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const town = p.get('town'); const service = p.get('service'); const q = p.get('q');
    if (town && towns.includes(town)) setTownFilter(town);
    if (service && serviceOptions.some(s => s.slug === service)) setServiceFilter(service);
    if (q) setSearch(q);
  }, []);

  const filtered = useMemo(() => {
    return contractors.filter(c => {
      if (townFilter && !c.townsServed.includes(townFilter)) return false;
      if (serviceFilter && !c.services.includes(serviceFilter)) return false;
      if (emergencyOnly && !c.emergencyService) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !c.name.toLowerCase().includes(q) &&
          !c.location.toLowerCase().includes(q) &&
          !c.services.some(s => (serviceLabels[s] ?? s).toLowerCase().includes(q))
        ) return false;
      }
      return true;
    });
  }, [contractors, townFilter, serviceFilter, emergencyOnly, search]);

  const featured = filtered.filter(c => c.tier === 'featured');
  const rest = filtered.filter(c => c.tier !== 'featured');

  const inputStyle = {
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    padding: '7px 11px',
    fontSize: '13px',
    background: 'white',
    color: '#374151',
    outline: 'none',
  };

  return (
    <div>
      {/* Filter bar */}
      <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '14px 16px', marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
        <input
          type="search"
          placeholder="Search contractors..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ ...inputStyle, minWidth: '160px', flex: '1 1 160px' }}
        />
        <select value={townFilter} onChange={e => setTownFilter(e.target.value)} style={{ ...inputStyle, flex: '1 1 140px' }}>
          <option value="">All towns</option>
          {towns.map(t => (
            <option key={t} value={t}>{t.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
          ))}
        </select>
        <select value={serviceFilter} onChange={e => setServiceFilter(e.target.value)} style={{ ...inputStyle, flex: '1 1 160px' }}>
          <option value="">All services</option>
          {serviceOptions.map(s => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#374151', cursor: 'pointer', whiteSpace: 'nowrap' }}>
          <input
            type="checkbox"
            checked={emergencyOnly}
            onChange={e => setEmergencyOnly(e.target.checked)}
            style={{ accentColor: '#dc2626', width: '15px', height: '15px' }}
          />
          24/7 emergency only
        </label>
        {(townFilter || serviceFilter || emergencyOnly || search) && (
          <button
            onClick={() => { setTownFilter(''); setServiceFilter(''); setEmergencyOnly(false); setSearch(''); }}
            style={{ fontSize: '12px', color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', textDecoration: 'underline' }}
          >
            Clear filters
          </button>
        )}
        <span style={{ fontSize: '12px', color: '#9ca3af', marginLeft: 'auto' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* No results */}
      {filtered.length === 0 && (
        <p style={{ color: '#6b7280', fontSize: '14px', textAlign: 'center', padding: '32px 0' }}>
          No contractors match these filters. Try broadening your search or <a href="/directory/" style={{ color: '#316d33' }}>view all listings</a>.
        </p>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#c45c08', marginBottom: '10px' }}>Featured Listings</p>
          <div style={{ background: 'white', border: '1px solid #e4d5bf', borderRadius: '6px', overflow: 'hidden' }}>
            {featured.map(c => <ContractorCard key={c.slug} c={c} />)}
          </div>
        </div>
      )}

      {/* All */}
      {rest.length > 0 && (
        <div>
          {featured.length > 0 && <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af', marginBottom: '10px' }}>All Listings</p>}
          <div style={{ background: 'white', border: '1px solid #e4d5bf', borderRadius: '6px', overflow: 'hidden' }}>
            {rest.map(c => <ContractorCard key={c.slug} c={c} />)}
          </div>
        </div>
      )}
    </div>
  );
}
