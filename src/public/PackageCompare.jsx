import { Link } from 'react-router-dom';
import { Arrow } from '../shared/Icons';
import { gate, guestsLabel, isFixed, ok, priceLabel, useLoad } from '../shared/lib';
import { COMPARE_MAX, useList } from '../shared/saved';
import { sb } from '../shared/supabase';

// Compares PACKAGES only (price, guests, menu, inclusions). Caterer profiles are compared on /compare.
export function PackageCompare() {
  const [ids, toggle] = useList('pkgcompare');
  const s = useLoad(async () => {
    if (!ids.length) return [];
    return ok(
      await sb
        .from('catering_packages')
        .select('*,caterer_profiles(caterer_id,business_name,status),package_menu_items(*),package_photos(image_url)')
        .in('package_id', ids)
        .eq('is_active', true),
    );
  }, [ids.join(',')]);
  const g = gate(s);
  if (g) return g;
  const rows = ids.map((id) => s.data.find((p) => p.package_id === id)).filter(Boolean);
  const cats = (p) => [...new Set(p.package_menu_items.map((m) => m.category))];
  return (
    <div className="wrap page">
      <div className="crumbs">
        <Link to="/caterers">Browse caterers</Link>
        <i>/</i>
        Compare packages
      </div>
      <div className="row-between">
        <div>
          <h1 className="h1">Compare packages.</h1>
          <p className="sub">Side by side: price, guests, menu and what's included.</p>
        </div>
        <Link className="btn out sm" to="/compare">
          Compare caterers →
        </Link>
      </div>
      {rows.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 28 }}>
          <h3>No packages to compare yet</h3>
          <p>Pick up to {COMPARE_MAX} packages with the Compare button on a caterer's profile or package page, then come back here.</p>
          <Link className="btn" to="/caterers">
            Browse caterers
          </Link>
        </div>
      ) : (
        <>
          <div className="cmp" style={{ '--n': rows.length }}>
            <div className="r">
              <div>
                <h3 className="h3" style={{ marginBottom: 10 }}>
                  Package details.
                </h3>
                <Link className="lnk small" to="/caterers">
                  ← Back to caterers
                </Link>
              </div>
              {rows.map((p) => (
                <div key={p.package_id}>
                  <div className="row-between" style={{ alignItems: 'center' }}>
                    <span className="tiny" style={{ color: 'var(--rust)', fontWeight: 600 }}>
                      {p.package_type === 'food' ? 'Food package' : 'Catering package'}
                    </span>
                    <button type="button" className="lnk mut small" onClick={() => toggle(p.package_id)}>
                      Remove ×
                    </button>
                  </div>
                  <div className="ph">{p.package_photos[0] ? <img src={p.package_photos[0].image_url} alt="" /> : null}</div>
                  <h3 className="h3">{p.name}</h3>
                  <small>by {p.caterer_profiles?.business_name}</small>
                  <Link className="lnk small" to={'/package/' + p.package_id} style={{ display: 'inline-block', marginTop: 10 }}>
                    View package →
                  </Link>
                </div>
              ))}
            </div>
            <div className="r">
              <div>Price</div>
              {rows.map((p) => (
                <div key={p.package_id}>
                  <b className="big">{priceLabel(p)}</b>
                  <small>{p.price_range || 'Indicative pricing'}</small>
                </div>
              ))}
            </div>
            <div className="r">
              <div>Guests</div>
              {rows.map((p) => (
                <div key={p.package_id}>{guestsLabel(p)}</div>
              ))}
            </div>
            <div className="r">
              <div>Customizable</div>
              {rows.map((p) => (
                <div key={p.package_id}>{p.is_customizable ? 'Yes, menu can be customized' : 'Set menu'}</div>
              ))}
            </div>
            <div className="r">
              <div>Menu</div>
              {rows.map((p) => (
                <div key={p.package_id}>
                  {cats(p).length === 0 && <span className="mut">No menu listed yet.</span>}
                  {cats(p).map((cat) => {
                    const items = p.package_menu_items.filter((m) => m.category === cat);
                    return (
                      <div key={cat} style={{ marginBottom: 8 }}>
                        <b className="small">
                          {cat}
                          {items[0].quantity ? ` · choose ${items[0].quantity}` : ''}
                        </b>
                        <small>{items.map((m) => m.item_name).join(' · ')}</small>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="r">
              <div>Inclusions</div>
              {rows.map((p) => (
                <div key={p.package_id}>{(p.inclusions || []).join(' · ') || 'Ask the caterer what is included.'}</div>
              ))}
            </div>
            <div className="r">
              <div>Tables &amp; chairs</div>
              {rows.map((p) => (
                <div key={p.package_id}>{p.package_type === 'food' ? 'Not part of a food package' : p.tables_chairs || 'Ask the caterer'}</div>
              ))}
            </div>
            <div className="r">
              <div>Interested?</div>
              {rows.map((p) => (
                <div key={p.package_id}>
                  <Link
                    className="btn block"
                    to={`/inquire/${p.caterer_profiles?.caterer_id}?pkg=${p.package_id}${isFixed(p) ? `&guests=${p.max_guests}` : ''}`}
                  >
                    Inquire about this package <Arrow />
                  </Link>
                </div>
              ))}
            </div>
          </div>
          {rows.length < COMPARE_MAX && (
            <p style={{ marginTop: 18 }}>
              <Link className="btn out sm" to="/caterers">
                + Add another package
              </Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}
