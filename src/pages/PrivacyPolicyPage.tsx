import { Link } from 'react-router-dom'

export function PrivacyPolicyPage() {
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
          <h1 className="text-3xl font-semibold text-slate-900">Politică de Confidențialitate</h1>
          <p className="mt-2 text-sm text-slate-400">Ultima actualizare: ianuarie 2025</p>

          <div className="prose-section mt-8 space-y-8 text-slate-600 leading-relaxed">

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">1. Cine suntem</h2>
              <p>
                C++ Visual Bacalaureat (<strong>„Serviciul"</strong>) este o platformă educațională gratuită
                pentru pregătirea examenului de Bacalaureat la informatică. Operatorul de date este
                Darius Cosoreci, cu sediul în România.
              </p>
              <p className="mt-2">
                Contact: <a href="mailto:cosorecid@gmail.com" className="text-primary-600 hover:underline">cosorecid@gmail.com</a>
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">2. Ce date colectăm și de ce</h2>

              <h3 className="font-medium text-slate-700 mt-4 mb-2">2.1 Date stocate local (pe dispozitivul tău)</h3>
              <p>
                Folosim <strong>localStorage</strong> exclusiv pentru funcționalitatea platformei:
              </p>
              <ul className="mt-2 ml-4 list-disc space-y-1 text-sm">
                <li><strong>Progres lecții</strong> — lecțiile parcurse, pasul la care ai rămas, preferința de viteză. Aceste date nu părăsesc niciodată dispozitivul tău.</li>
                <li><strong>Cod playground</strong> — codul C++ scris în playground, salvat local pentru a nu fi pierdut la reîmprospătarea paginii.</li>
                <li><strong>Preferințe</strong> — setările de animație și opt-out analytics.</li>
              </ul>
              <p className="mt-2 text-sm text-slate-500">
                Aceste date sunt stocate exclusiv în browserul tău și pot fi șterse oricând din setările browserului.
              </p>

              <h3 className="font-medium text-slate-700 mt-5 mb-2">2.2 Date de analiză anonimă</h3>
              <p>
                Când folosești Serviciul, serverul nostru înregistrează automat <strong>adresa IP</strong> și
                evenimentele de navigare (ex. începerea sau finalizarea unei lecții). Aceste date sunt folosite
                exclusiv pentru a înțelege cum este utilizată platforma și pentru a o îmbunătăți.
              </p>
              <p className="mt-2 text-sm">
                Analizele sunt dezactivate automat dacă browserul tău trimite semnalul <em>Do Not Track</em> sau
                dacă optezi pentru dezactivare din secțiunea de mai jos.
              </p>
              <p className="mt-2 text-sm">
                <strong>Temei juridic:</strong> interes legitim (Art. 6 alin. 1 lit. f GDPR), echilibrat de
                posibilitatea de opt-out și absența oricărei profilări individuale.
              </p>

              <h3 className="font-medium text-slate-700 mt-5 mb-2">2.3 Feedback-ul trimis voluntar</h3>
              <p>
                Dacă trimiți feedback despre o lecție (butonul „Ai o problemă cu acest pas?"), colectăm:
                tipul problemei (confuz / eroare / sugestie), lecția și pasul în cauză, și orice text
                opțional pe care îl introduci (max. 500 caractere). IP-ul tău este înregistrat de server
                la momentul trimiterii.
              </p>
              <p className="mt-2 text-sm">
                <strong>Temei juridic:</strong> consimțământ implicit prin acțiunea deliberată de trimitere
                (Art. 6 alin. 1 lit. a GDPR).
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Nu include informații personale în câmpul de feedback. Nu te identifica prin nume, email sau
                alte date personale.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">3. Cu cine partajăm datele</h2>
              <p>
                Nu vindem și nu cedăm date personale terților. Folosim următorii procesatori de date:
              </p>
              <ul className="mt-2 ml-4 list-disc space-y-2 text-sm">
                <li>
                  <strong>Vercel Inc.</strong> — furnizor de hosting. Toate cererile HTTP trec prin
                  infrastructura lor.{' '}
                  <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                    Politica de confidențialitate Vercel
                  </a>
                </li>
                <li>
                  <strong>Google LLC (Google Fonts)</strong> — fonturile platformei sunt încărcate de
                  pe serverele Google. La încărcarea paginii, browserul tău face o cerere către
                  <code className="mx-1 rounded bg-slate-100 px-1 text-xs">fonts.googleapis.com</code>,
                  transferând adresa IP către Google.{' '}
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                    Politica de confidențialitate Google
                  </a>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">4. Cât timp păstrăm datele</h2>
              <ul className="ml-4 list-disc space-y-1 text-sm">
                <li><strong>Datele locale (localStorage)</strong> — până când le ștergi din browser.</li>
                <li><strong>Jurnalele serverului (IP + evenimente)</strong> — maximum 90 de zile, după care sunt șterse automat.</li>
                <li><strong>Feedback</strong> — păstrat atât timp cât este util pentru îmbunătățirea platformei, dar cel mult 1 an.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">5. Drepturile tale (GDPR)</h2>
              <p>În calitate de persoană vizată, ai dreptul să:</p>
              <ul className="mt-2 ml-4 list-disc space-y-1 text-sm">
                <li><strong>Accesezi</strong> datele pe care le deținem despre tine</li>
                <li><strong>Rectifici</strong> datele inexacte</li>
                <li><strong>Ștergi</strong> datele („dreptul de a fi uitat")</li>
                <li><strong>Te opui</strong> prelucrării bazate pe interes legitim</li>
                <li><strong>Portabilizezi</strong> datele într-un format structurat</li>
                <li><strong>Depui plângere</strong> la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP)</li>
              </ul>
              <p className="mt-3 text-sm">
                Pentru a exercita oricare dintre aceste drepturi, scrie-ne la{' '}
                <a href="mailto:cosorecid@gmail.com" className="text-primary-600 hover:underline">cosorecid@gmail.com</a>.
                Răspundem în maximum 30 de zile.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3">6. Modificări ale acestei politici</h2>
              <p>
                Dacă modificăm această politică în mod semnificativ, vom actualiza data de mai sus.
                Continuarea utilizării Serviciului după modificare constituie acceptul noii politici.
              </p>
            </section>

          </div>
        </div>
      </article>
    </main>
  )
}
