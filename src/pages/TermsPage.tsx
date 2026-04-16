import { Link } from 'react-router-dom'

export function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="px-4 pt-6 pb-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between rounded-2xl border border-slate-200/60 bg-white/85 px-4 py-3 shadow-sm backdrop-blur-md">
          <Link to="/" className="flex items-center gap-3">
            <img src="/images/logo.png" alt="C++ Visual Bacalaureat" className="h-10 w-10 object-contain" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400 font-medium">C++ Visual</p>
              <p className="text-sm font-semibold text-slate-900 leading-tight">Bacalaureat</p>
            </div>
          </Link>
          <Link
            to="/"
            className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          >
            ← Înapoi acasă
          </Link>
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-4 pb-16 pt-8">
        <div className="rounded-2xl border border-slate-200 bg-white px-8 py-10 shadow-sm">
          <h1 className="text-3xl font-semibold text-slate-900">Termeni și Condiții de Utilizare</h1>
          <p className="mt-2 text-sm text-slate-400">Ultima actualizare: ianuarie 2025</p>

          <div className="mt-8 space-y-8 text-slate-600 leading-relaxed">

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">1. Acceptarea termenilor</h2>
              <p>
                Prin accesarea și utilizarea platformei C++ Visual Bacalaureat (<strong>„Serviciul"</strong>),
                ești de acord cu acești termeni. Dacă nu ești de acord, te rugăm să nu folosești Serviciul.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">2. Descrierea Serviciului</h2>
              <p>
                C++ Visual Bacalaureat este o platformă educațională gratuită care oferă lecții interactive,
                vizualizare a execuției codului C++ și un playground pentru pregătirea examenului de Bacalaureat
                la informatică. Serviciul este oferit <strong>„ca atare"</strong>, fără garanții privind
                disponibilitatea continuă sau absența erorilor.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">3. Utilizare acceptabilă</h2>
              <p>Prin folosirea Serviciului, te angajezi:</p>
              <ul className="mt-2 ml-4 list-disc space-y-1 text-sm">
                <li>Să nu trimiți feedback cu conținut ofensator, abuziv sau ilegal</li>
                <li>Să nu încerci să supraîncarci, să perturbi sau să compromită platforma</li>
                <li>Să nu colectezi date despre alți utilizatori prin intermediul Serviciului</li>
                <li>Să folosești Serviciul exclusiv în scopuri educaționale personale</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">4. Proprietate intelectuală</h2>
              <p>
                Conținutul platformei (lecții, explicații, cod exemplu, design) este proprietatea lui
                Darius Cosoreci și este protejat de drepturile de autor. Îl poți folosi exclusiv
                în scopuri personale, necomerciale, de pregătire pentru Bacalaureat.
                Reproducerea sau redistribuirea fără acord scris este interzisă.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">5. Limitarea răspunderii</h2>
              <p>
                Serviciul este oferit gratuit și în scop educațional. Nu ne asumăm răspunderea pentru
                rezultatele la examen sau pentru eventualele erori din conținut. Dacă identifici o greșeală,
                folosește butonul de feedback din lecție sau scrie-ne la{' '}
                <a href="mailto:cosorecid@gmail.com" className="text-primary-600 hover:underline">cosorecid@gmail.com</a>.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">6. Modificări</h2>
              <p>
                Ne rezervăm dreptul de a modifica acești termeni oricând. Versiunea actualizată va fi
                publicată pe această pagină cu o dată nouă. Continuarea utilizării Serviciului după
                modificare constituie acceptul noilor termeni.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">7. Contact</h2>
              <p>
                Pentru orice întrebări legate de acești termeni:{' '}
                <a href="mailto:cosorecid@gmail.com" className="text-primary-600 hover:underline">cosorecid@gmail.com</a>
              </p>
            </section>

          </div>
        </div>
      </article>
    </main>
  )
}
