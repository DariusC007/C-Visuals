import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

const schemaJson = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'Despre C++ Visual Bacalaureat',
  description: 'Cine a construit C++ Visual Bacalaureat și de ce.',
  author: {
    '@type': 'Person',
    name: 'Darius Cosoreci',
    email: 'cosorecid@gmail.com',
    url: 'https://github.com/DariusC007',
    sameAs: [
      'https://github.com/DariusC007',
      'https://instagram.com/darius_cosoreci',
    ],
  },
}

export function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Helmet>
        <title>Despre — C++ Visual Bacalaureat</title>
        <meta
          name="description"
          content="Cine a construit C++ Visual Bacalaureat, cum sunt create lecțiile și de ce vizualizarea codului C++ ajută elevii să ia note mai bune la Bacalaureat."
        />
        <link rel="canonical" href="/despre" />
        <script type="application/ld+json">{JSON.stringify(schemaJson)}</script>
      </Helmet>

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
        <div className="rounded-2xl border border-slate-200 bg-white px-8 py-10 shadow-sm space-y-8 text-slate-600 leading-relaxed">

          <div>
            <h1 className="text-3xl font-semibold text-slate-900">Despre C++ Visual Bacalaureat</h1>
            <p className="mt-2 text-slate-500 text-sm">Platformă educațională gratuită pentru Bacalaureat informatică</p>
          </div>

          <section>
            <h2 className="text-lg font-semibold text-slate-800 mb-3">Cine am construit asta</h2>
            <p>
              Sunt <strong>Darius Cosoreci</strong>, developer pasionat de educație și C++. Am construit
              C++ Visual Bacalaureat pentru că, pregătindu-mă pentru propriul examen, am realizat că
              niciun instrument vizual nu exista în română pentru înțelegerea codului pas cu pas.
            </p>
            <p className="mt-3">
              Manualele explică algoritmii în text. Profesorii desenează pe tablă. Dar nicăieri nu puteai
              să <em>execuți</em> codul și să urmărești exact ce se întâmplă cu variabilele, vectorii
              și matricile, la fiecare linie.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-800 mb-3">Ce oferă platforma</h2>
            <ul className="space-y-2 ml-4 list-disc text-sm">
              <li><strong>70+ lecții interactive</strong> care acoperă întreaga programă de Bacalaureat informatică C++</li>
              <li><strong>Vizualizare pas cu pas</strong> — urmărești exact cum se modifică memoria la fiecare linie de cod</li>
              <li><strong>Playground C++</strong> — execuți programe C++ de nivel Bac direct în browser, fără instalare</li>
              <li><strong>Playground Grafuri</strong> — construiești și analizezi grafuri orientate/neorientate interactiv</li>
              <li><strong>Erori frecvente</strong> — pentru fiecare capitol, cele mai comune greșeli de la Bacalaureat</li>
              <li><strong>Mod print</strong> — fiecare lecție poate fi printată ca fișă de studiu</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-800 mb-3">Cum sunt create lecțiile</h2>
            <p>
              Fiecare lecție urmează structura programei oficiale de Bacalaureat. Pașii de vizualizare
              sunt scriși manual, verificând că fiecare tranziție de memorie reflectă exact ce face
              compilatorul C++ standard. Exemplele de cod sunt testate și sunt conforme cu cerințele
              examenului național.
            </p>
            <p className="mt-3">
              Secțiunea „Greșeli frecvente" din fiecare lecție este bazată pe tipare reale de erori
              observate în subiecte de Bacalaureat din anii anteriori.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-800 mb-3">Contact</h2>
            <p>
              Ai găsit o eroare într-o lecție? Vrei să sugerezi un subiect nou? Scrie-mi:
            </p>
            <p className="mt-2">
              <a href="mailto:cosorecid@gmail.com" className="text-primary-600 hover:underline font-medium">
                cosorecid@gmail.com
              </a>
            </p>
            <div className="mt-4 flex items-center gap-4">
              <a
                href="https://github.com/DariusC007"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                GitHub
              </a>
              <a
                href="https://instagram.com/darius_cosoreci"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="4" y="4" width="16" height="16" rx="5" />
                  <circle cx="12" cy="12" r="4.25" />
                  <circle cx="17" cy="7" r="1.3" fill="currentColor" stroke="none" />
                </svg>
                Instagram
              </a>
            </div>
          </section>

        </div>
      </article>
    </main>
  )
}
