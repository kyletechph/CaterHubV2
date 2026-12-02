import { Link } from 'react-router-dom';
import { Arrow, Bookmark } from '../shared/Icons';
import { gate, ok, useLoad } from '../shared/lib';
import { COMPARE_MAX, useList } from '../shared/saved';
import { sb } from '../shared/supabase';
import { isVerified } from '../shared/Reviews';
export function Compare() {
  const [ids, toggle] = useList('compare');
  const [saved] = useList('saved');
  const s = useLoad(async () => {
    if (!ids.length) return [];
    return ok(
      await sb
        .from('caterer_profiles')
        .select('*,service_areas(area_name),catering_packages(*,package_photos(image_url))')
        .in('caterer_id', ids)
        .eq('status', 'Published'),
    );
  }, [ids.join(',')]);
  const g = gate(s);
  if (g) return g;
  const rows = ids.map((id) => s.data.find((c) => c.caterer_id === id)).filter(Boolean);
  const count = (c, kind) => c.catering_packages.filter((p) => p.is_active && (p.package_type || 'catering') === kind).length;
  return (
    <div className="wrap page">
      <div className="crumbs">
        <Link to="/caterers">Browse caterers</Link>
        <i>/</i>
        Compare caterers
      </div>
      <div className="row-between">
        <div>
          <h1 className="h1">Compare your kind of caterer.</h1>
          <p className="sub">A clearer look at what's right for your gathering.</p>
        </div>
        <Link className="btn out sm" to="/saved">
          <Bookmark /> Saved caterers <span className="cnt">{saved.length}</span>
        </Link>
      </div>
      {rows.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 28 }}>
          <h3>Nothing to compare yet</h3>
          <p>Pick up to {COMPARE_MAX} caterers with the Compare button on the directory, then come back here.</p>
          <Link className="btn" to="/caterers">
            Browse caterers
          </Link>
        </div>
      ) : (
        <>
          <div className="cmp-top" style={{ gridTemplateColumns: '1fr' }}>
            <div className="small mut">
              This compares caterer profiles: who they are, where they serve and how much they can handle. To compare prices and menus,
              use <Link className="lnk" to="/compare/packages">Compare packages</Link>.
            </div>
          </div>
          <div className="row-between" style={{ alignItems: 'center', marginBottom: 14 }}>
            <span className="small">
              <span className="cnt" style={{ marginLeft: 0, marginRight: 8 }}>
                {rows.length}
              </span>
              {rows.length} of {COMPARE_MAX} comparison slots filled
            </span>
            {rows.length < COMPARE_MAX && (
              <Link className="btn out sm" to="/caterers">
                + Add another caterer
              </Link>
            )}
          </div>
          <div className="cmp" style={{ '--n': rows.length }}>
            <div className="r">
              <div>
                <h3 className="h3" style={{ marginBottom: 10 }}>
                  The details that matter.
                </h3>
                <p className="small mut">Compare caterer profiles, then confirm the details with each caterer.</p>
                <Link className="lnk small" to="/caterers">
                  ← Back to caterers
                </Link>
              </div>
              {rows.map((c, i) => (
                <div key={c.caterer_id}>
                  <div className="row-between" style={{ alignItems: 'center' }}>
                    <span className="tiny" style={{ color: 'var(--rust)', fontWeight: 600 }}>
                      Selected to compare
                    </span>
                    <button type="button" className="lnk mut small" onClick={() => toggle(c.caterer_id)}>
                      Remove ×
                    </button>
                  </div>
                  <div className="ph">
                    {c.cover_image || c.logo ? (
                      <img src={c.cover_image || c.logo} alt="" />
                    ) : (
                      <span className="ph-empty">{(c.business_name || '?').trim().charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <h3 className="h3">{c.business_name}</h3>
                  <small>{c.service_areas[0]?.area_name || 'Calbayog City'}</small>
                  <Link className="lnk small" to={'/caterer/' + c.caterer_id} style={{ display: 'inline-block', marginTop: 10 }}>
                    View profile →
                  </Link>
                </div>
              ))}
            </div>
            <div className="r">
              <div>About</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>
                  {c.tagline || 'Local catering for your celebrations.'}
                  {c.description && (
                    <small>{c.description.length > 160 ? c.description.slice(0, 160).trim() + '…' : c.description}</small>
                  )}
                </div>
              ))}
            </div>
            <div className="r">
              <div>Event types</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>{c.event_types.join(' · ') || '—'}</div>
              ))}
            </div>
            <div className="r">
              <div>Guest capacity</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>
                  {c.min_guests}–{c.max_guests} guests
                </div>
              ))}
            </div>
            <div className="r">
              <div>Service area</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>
                  {c.service_areas.map((a) => a.area_name).join(', ') || 'Calbayog City'}
                  <small>{c.note || (c.out_of_town ? 'Out-of-town events accepted. Ask about fees.' : 'Travel and delivery fees: confirm with caterer.')}</small>
                </div>
              ))}
            </div>
            <div className="r">
              <div>Address</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>{c.address || '—'}</div>
              ))}
            </div>
            <div className="r">
              <div>Contact</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>
                  {c.contact_number || '—'}
                  {c.email && <small>{c.email}</small>}
                </div>
              ))}
            </div>
            <div className="r">
              <div>Packages offered</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>
                  {count(c, 'catering')} catering · {count(c, 'food')} food
                  <small>{c.catering_packages.some((p) => p.is_active && p.is_customizable) ? 'Offers customizable menus' : 'Set menus'}</small>
                </div>
              ))}
            </div>
            <div className="r">
              <div>Verification</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>{isVerified(c) ? 'Verified (automatic check)' : 'Not verified yet'}</div>
              ))}
            </div>
            <div className="r">
              <div>Ready to ask a few questions?</div>
              {rows.map((c) => (
                <div key={c.caterer_id}>
                  <Link className="btn block" to={`/inquire/${c.caterer_id}`}>
                    Send inquiry <Arrow />
                  </Link>
                </div>
              ))}
            </div>
          </div>
          <div className="two" style={{ gridTemplateColumns: 'minmax(0, 1fr)', marginTop: 28 }}>
            <div>
              <h4 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>A comparison is a starting point.</h4>
              <p className="small mut">
                Confirm your menu, inclusions, dietary requests, allergen handling and final quote directly with the caterer.
                Availability is not a reservation.
              </p>
              <p className="small mut">Photos show presentation style, not verified customer evidence. No ratings or verification badges are assumed.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
