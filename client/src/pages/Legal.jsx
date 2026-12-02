export default function Legal() {
  return (
    <section className="page page-narrow">
      <article className="card legal">
        <h1>Mentions légales et données personnelles</h1>

        <h2>Éditeur</h2>
        <p>SupportHub — projet réalisé dans le cadre du titre CDA.</p>

        <h2>Hébergement</h2>
        <p>Application hébergée sur un serveur situé dans l'Union européenne.</p>

        <h2>Données collectées</h2>
        <p>
          Nom, email professionnel, tickets et messages. Elles servent uniquement à traiter les demandes
          d'assistance.
        </p>

        <h2>Durée de conservation</h2>
        <p>Les tickets fermés sont supprimés après 1 an. Le compte est supprimé sur simple demande.</p>

        <h2>Vos droits (RGPD)</h2>
        <p>
          Accès, rectification et suppression de vos données :{' '}
          <a href="mailto:contact@supporthub.fr">contact@supporthub.fr</a>
        </p>
      </article>
    </section>
  );
}
