import { PortableText } from '@portabletext/react';
import { portableTextComponents } from '@/sanity/lib/portable-text/pt-componets';
import styles from './AlertsAndInsights.module.css';

function CollapsibleList({ title, intro, items, emptyText, accentClass }) {
  return (
    <div>
      <h3 className="heading-md text-blue-800">{title}</h3>
      <p className="text-small text-grey-600 mb-8">{intro}</p>
      <div>
        {items?.length > 0 ? (
          items.map((item) => (
            <details key={item._id} className={styles.collapsible + ' mb-4'}>
              <summary className={styles.summary + ' ' + accentClass}>
                <span className="text-regular text-blue-800">{item.title}</span>
                <span className={styles.chevron} aria-hidden="true"></span>
              </summary>
              <div className={styles.content + ' ' + accentClass}>
                <div className="text-small text-grey-600">
                  <PortableText
                    value={item.description}
                    components={portableTextComponents}
                  />
                </div>
              </div>
            </details>
          ))
        ) : (
          <p className="text-small text-grey-600">{emptyText}</p>
        )}
      </div>
    </div>
  );
}

export default function AlertsAndInsights({ alerts, insights }) {
  return (
    <section className="container-main grid grid-cols-1 gap-8 sm:grid-cols-2">
      <CollapsibleList
        title="Alerts"
        intro="Alerts are the critical 'watch-outs', the common challenges, tensions, complexities, and areas where we learned special attention is required."
        items={alerts}
        emptyText="No alerts available."
        accentClass={styles.alert}
      />
      <CollapsibleList
        title="Insights"
        intro="Insights are the key discoveries that emerged from our work and point to promising pathways and core principles."
        items={insights}
        emptyText="No insights available."
        accentClass={styles.insight}
      />
    </section>
  );
}
