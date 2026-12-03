import { ArrowLeft } from 'lucide-react';

interface PrivacyPageProps {
  onBack: () => void;
}

export function PrivacyPage({ onBack }: PrivacyPageProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 items-center gap-2 rounded-lg border border-app bg-elevated px-3 text-sm font-medium transition-colors hover:text-app"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>
      </div>

      <article className="rounded-3xl border border-app bg-elevated p-6 shadow-card sm:p-10">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Política de Privacidad
        </h1>
        <p className="mt-2 text-sm text-muted">
          Última actualización: 25/11/2026
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted">
          <section>
            <h2 className="text-base font-semibold text-app">
              1. Responsable del tratamiento
            </h2>
            <p className="mt-2">
              El responsable del tratamiento de los datos personales es:
            </p>
            <ul className="mt-2 space-y-1">
              <li>
                <strong className="text-app">Aitor Sánchez Gutiérrez</strong>
              </li>
              <li>
                Correo:{' '}
                <a
                  href="mailto:blog.cottage627@passinbox.com"
                  className="text-accent hover:underline"
                >
                  blog.cottage627@passinbox.com
                </a>
              </li>
              <li>
                Sitio web:{' '}
                <a
                  href="https://aitorsanchez.pages.dev/contacto"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  aitorsanchez.pages.dev/contacto
                </a>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">
              2. Datos que recogemos
            </h2>
            <p className="mt-2">
              Cuando visitas este sitio web, se recoge la siguiente información
              mediante el script de analítica privada alojado en Cloudflare
              Workers:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>Dirección IP</li>
              <li>Navegador y sistema operativo (extraídos del User-Agent)</li>
              <li>URL de la página visitada</li>
              <li>Fecha y hora de la visita / última actividad</li>
              <li>
                Identificador de sesión generado a partir de un hash (SHA-256 de{' '}
                <code className="rounded bg-app px-1 text-xs">
                  app_id + IP + User-Agent
                </code>
                )
              </li>
            </ul>
            <p className="mt-2">
              No se recogen nombres, correos electrónicos, datos de formularios
              ni ninguna otra información identificativa directa, salvo que el
              usuario la facilite voluntariamente a través de formularios de
              contacto u otros medios.
            </p>
            <p className="mt-2">
              Las paletas, favoritos y preferencias de ColorLab se almacenan
              únicamente en tu navegador (IndexedDB / LocalStorage) y no se
              envían a ningún servidor de la aplicación.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">
              3. Finalidad del tratamiento
            </h2>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>
                Elaborar estadísticas de uso del sitio web (número de visitas,
                páginas más vistas, navegadores, sistemas operativos y países de
                origen).
              </li>
              <li>Detectar y prevenir abusos o usos indebidos.</li>
              <li>Mejorar el funcionamiento y la experiencia del sitio.</li>
            </ul>
            <p className="mt-2">
              No se utilizan con fines publicitarios ni se venden a terceros.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">4. Base legal</h2>
            <p className="mt-2">
              El tratamiento se basa en el{' '}
              <strong className="text-app">interés legítimo</strong> del
              responsable (artículo 6.1.f del RGPD) para conocer el uso de su
              sitio web y mejorar el servicio, siempre que no prevalezcan los
              derechos e intereses del interesado.
            </p>
            <p className="mt-2">
              Si en el futuro se implementara un banner de cookies o se
              solicitara consentimiento explícito, se indicará en esta política.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">
              5. Conservación de los datos
            </h2>
            <p className="mt-2">
              Los datos de visitas se conservan durante el tiempo necesario para
              cumplir las finalidades descritas y, como máximo,{' '}
              <strong className="text-app">24 meses</strong> desde la última
              actividad registrada. Transcurrido ese plazo se eliminan o se
              anonimizan de forma irreversible.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">
              6. Destinatarios y encargados del tratamiento
            </h2>
            <p className="mt-2">
              Los datos se almacenan y procesan en la infraestructura de{' '}
              <strong className="text-app">Cloudflare, Inc.</strong> (Workers y
              base de datos D1), que actúa como encargado del tratamiento.
            </p>
            <p className="mt-2">
              Cloudflare cuenta con las garantías adecuadas conforme al RGPD
              (incluidas Cláusulas Contractuales Tipo y medidas de seguridad
              técnicas y organizativas).
            </p>
            <p className="mt-2">
              No se ceden datos a otros terceros, salvo obligación legal.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">
              7. Transferencias internacionales
            </h2>
            <p className="mt-2">
              Cloudflare tiene servidores en Estados Unidos y en otros países.
              Las transferencias se realizan con las garantías previstas en el
              RGPD (Cláusulas Contractuales Tipo de la Comisión Europea y demás
              medidas complementarias).
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">
              8. Derechos de los interesados
            </h2>
            <p className="mt-2">
              Puedes ejercer en cualquier momento los siguientes derechos:
              acceso, rectificación, supresión («derecho al olvido»), limitación
              del tratamiento, oposición y portabilidad.
            </p>
            <p className="mt-2">
              Para ejercerlos, envía un correo a{' '}
              <a
                href="mailto:blog.cottage627@passinbox.com"
                className="text-accent hover:underline"
              >
                blog.cottage627@passinbox.com
              </a>{' '}
              indicando el derecho que deseas ejercer y aportando la información
              necesaria para localizar tus datos (por ejemplo, la dirección IP o
              el periodo aproximado de la visita).
            </p>
            <p className="mt-2">
              También tienes derecho a presentar una reclamación ante la Agencia
              Española de Protección de Datos (
              <a
                href="https://www.aepd.es/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                www.aepd.es
              </a>
              ).
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">
              9. Cookies y tecnologías similares
            </h2>
            <p className="mt-2">
              Este sitio utiliza un script de seguimiento propio que se carga
              desde el dominio del panel de analítica. Este script no instala
              cookies de terceros ni realiza seguimiento publicitario.
            </p>
            <p className="mt-2">
              Si el navegador tiene activado el bloqueo de scripts o se utiliza
              una extensión de privacidad, el seguimiento puede no ejecutarse.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">10. Seguridad</h2>
            <p className="mt-2">
              Se aplican medidas técnicas y organizativas adecuadas para
              proteger los datos contra el acceso no autorizado, la pérdida o la
              alteración (incluyendo el uso de API keys de alta entropía,
              sentencias preparadas, rate limiting y cabeceras de seguridad).
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-app">
              11. Cambios en la política
            </h2>
            <p className="mt-2">
              Nos reservamos el derecho a modificar esta Política de Privacidad
              para adaptarla a cambios legislativos o de funcionamiento. La
              versión actualizada se publicará en esta misma página con la fecha
              de la última revisión.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
