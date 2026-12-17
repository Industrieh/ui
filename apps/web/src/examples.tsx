import {
  Accordion,
  Avatar,
  Board,
  Box,
  Button,
  Checkbox,
  Combobox,
  Counter,
  DateField,
  Dial,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  Figure,
  Filters,
  HealthBars,
  Horizon,
  Icon,
  type IconName,
  icons,
  Kbd,
  List,
  ListRow,
  Logo,
  Menu,
  Notice,
  Progress,
  SaveBar,
  Segmented,
  Select,
  Setting,
  Slider,
  Stats,
  Status,
  Stepper,
  Switch,
  Tabs,
  Tag,
  Timeline,
  Toast,
  Tooltip,
  Tree,
} from '@industrieh/ui-react'
import { Launch, WindowBar } from '@industrieh/ui-react/desktop'
import { type ReactNode, useState } from 'react'

interface Example {
  name: string
  /** Quand le prendre. */
  use: string
  Demo: () => ReactNode
}

interface Group {
  id: string
  title: string
  examples: Example[]
}

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">{children}</div>
)

const Fields = ({ children }: { children: ReactNode }) => (
  <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">{children}</div>
)

const BRANCHES = [
  'main',
  'release/2.4',
  'feat/checkout',
  'feat/search',
  'fix/cart-total',
  'fix/footer',
]

function MenuDemo() {
  const [last, setLast] = useState('rien')
  return (
    <Row>
      <Menu
        label="Actions du ticket"
        align="start"
        items={[
          {
            label: 'Ouvrir',
            icon: 'arrow-right',
            shortcut: 'o',
            onSelect: () => setLast('Ouvrir'),
          },
          { label: 'Attacher à une branche', icon: 'branch', onSelect: () => setLast('Attacher') },
          { label: 'Fusionner', icon: 'merge', disabled: true },
          'separator',
          { label: 'Supprimer', icon: 'trash', danger: true, onSelect: () => setLast('Supprimer') },
        ]}
      />
      <Menu
        label="Trier"
        align="start"
        icon="chevron-down"
        items={[{ label: 'Par date' }, { label: 'Par nom' }]}
      >
        Trier
      </Menu>
      <span className="text-muted">Dernier choix : {last}</span>
    </Row>
  )
}

function DialogDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Row>
        <Button variant="danger" icon="trash" onClick={() => setOpen(true)}>
          Supprimer le projet
        </Button>
      </Row>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Supprimer shop ?"
        actions={
          <>
            <Button onClick={() => setOpen(false)}>Garder</Button>
            <Button variant="danger-solid" onClick={() => setOpen(false)}>
              Supprimer
            </Button>
          </>
        }
      >
        Les étiquettes des branches seront perdues. Le dépôt git ne change pas.
      </Dialog>
    </>
  )
}

function ToastDemo() {
  const [shown, setShown] = useState(false)
  return (
    <Row>
      <Button onClick={() => setShown(true)}>Déplacer le ticket</Button>
      {shown && (
        <Toast
          duration={6000}
          onClose={() => setShown(false)}
          action={{ label: 'Annuler', onSelect: () => setShown(false) }}
        >
          shop#44 est passé dans En cours
        </Toast>
      )}
    </Row>
  )
}

function DrawerDemo() {
  return (
    <div className="max-w-[400px]">
      <Drawer open inline onClose={() => {}} title="shop#38">
        <Setting title="Statut">
          <Select
            label="Statut"
            hideLabel
            defaultValue="blocked"
            options={[
              { value: 'progress', label: 'En cours', icon: 'clock' },
              { value: 'blocked', label: 'Bloqué', icon: 'warning', tone: 'warn' },
              { value: 'done', label: 'Terminé', icon: 'check-circle', tone: 'ok' },
            ]}
          />
        </Setting>
        <Setting title="Points">
          <Stepper label="Points" defaultValue={3} min={1} max={13} />
        </Setting>
      </Drawer>
    </div>
  )
}

const START = [
  { id: '44', code: 'shop#44', column: 'todo', title: 'Afficher la date de livraison', who: '' },
  {
    id: '41',
    code: 'shop#41',
    column: 'progress',
    title: 'Payer avec une carte',
    who: 'Camille Martin',
  },
  {
    id: '38',
    code: 'shop#38',
    column: 'blocked',
    title: 'Chercher dans le catalogue',
    who: 'Camille Martin',
    note: 'Attend un accès',
    noteTone: 'warn' as const,
  },
  { id: '35', code: 'shop#35', column: 'done', title: 'Pastille du panier', who: 'Noah Petit' },
]

function BoardDemo() {
  const [cards, setCards] = useState(START)
  return (
    <Board
      label="Tickets"
      columns={[
        { id: 'todo', label: 'À faire' },
        { id: 'progress', label: 'En cours', icon: 'clock' },
        { id: 'blocked', label: 'Bloqué', tone: 'warn' },
        { id: 'done', label: 'Terminé', tone: 'ok' },
      ]}
      cards={cards}
      onMove={(id, column) => setCards(cards.map((c) => (c.id === id ? { ...c, column } : c)))}
    />
  )
}

function TreeDemo() {
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <Box screen title="Branches" flush>
      <Tree
        label="Branches"
        columns={['Main', 'Release', 'Feature', 'Bug']}
        selected={selected}
        onSelect={setSelected}
        nodes={[
          { id: 'm', parent: null, column: 0, icon: 'shape-target', title: 'main' },
          {
            id: 'r',
            parent: 'm',
            column: 1,
            icon: 'shape-triangle',
            prefix: 'release/',
            title: '2.4',
          },
          {
            id: 'c',
            parent: 'r',
            column: 2,
            icon: 'shape-star',
            prefix: 'feat/',
            title: 'checkout',
            detail: <Status tone="ok">Prête</Status>,
          },
          {
            id: 'b',
            parent: 'r',
            column: 3,
            icon: 'shape-diamond',
            prefix: 'fix/',
            title: 'cart-total',
            detail: <Status tone="warn">En retard</Status>,
          },
        ]}
      />
    </Box>
  )
}

export const groups: Group[] = [
  {
    id: 'actions',
    title: 'Actions',
    examples: [
      {
        name: 'Button',
        use: 'Commence par un verbe. Un seul primary par écran, jamais vert.',
        Demo: () => (
          <Row>
            <Button variant="primary" icon="plus">
              Créer un ticket
            </Button>
            <Button icon="refresh">Synchroniser</Button>
            <Button variant="ghost">Annuler</Button>
            <Button variant="danger">Supprimer</Button>
            <Button busy icon="refresh">
              Envoi en cours
            </Button>
            <Button disabled>Indisponible</Button>
          </Row>
        ),
      },
      {
        name: 'Tooltip',
        use: 'Le nom d’un bouton sans texte, et sa touche. Jamais une information importante.',
        Demo: () => (
          <Row>
            <Tooltip text="Tout récupérer" shortcut="R">
              <Button icon="refresh" label="Tout récupérer" />
            </Tooltip>
            <Tooltip text="Revenir en arrière" shortcut="z">
              <Button icon="undo" label="Revenir en arrière" />
            </Tooltip>
          </Row>
        ),
      },
      { name: 'Menu', use: 'Les actions secondaires d’un élément.', Demo: MenuDemo },
      {
        name: 'Segmented',
        use: 'Deux à quatre choix courts, dont un toujours actif.',
        Demo: () => (
          <Row>
            <Segmented
              label="Vue"
              options={[
                { value: 'cards', label: 'Cartes' },
                { value: 'board', label: 'Tableau' },
                { value: 'table', label: 'Liste' },
              ]}
            />
            <Segmented
              label="Filtrer"
              variant="filter"
              options={[
                { value: 'all', label: 'Tous', count: 12 },
                { value: 'free', label: 'Sans branche', count: 8 },
              ]}
            />
          </Row>
        ),
      },
      {
        name: 'Filters',
        use: 'Résume des états et permet d’en éclairer un.',
        Demo: () => (
          <Filters
            label="États"
            options={[
              { value: 'ok', label: '2 prêtes', tone: 'ok' },
              { value: 'warn', label: '1 en retard', tone: 'warn' },
            ]}
          />
        ),
      },
    ],
  },
  {
    id: 'champs',
    title: 'Champs',
    examples: [
      {
        name: 'Field',
        use: 'Un texte à saisir. L’erreur remplace l’aide et dit comment corriger.',
        Demo: () => (
          <Fields>
            <Field label="Nom du projet" hint="Visible dans l’onglet." defaultValue="shop" />
            <Field
              label="Domaine"
              error="Ajoute une extension, comme .fr"
              defaultValue="wargameapp"
            />
            <Field label="Rechercher" icon="search" shortcut="/" placeholder="Trouver un ticket" />
          </Fields>
        ),
      },
      {
        name: 'Select',
        use: 'Un choix dans une liste courte. L’icône dit la sorte ou l’état.',
        Demo: () => (
          <Fields>
            <Select
              label="Statut"
              defaultValue="blocked"
              options={[
                { value: 'todo', label: 'À faire', icon: 'circle', tone: 'muted' },
                { value: 'blocked', label: 'Bloqué', icon: 'warning', tone: 'warn' },
                { value: 'done', label: 'Terminé', icon: 'check-circle', tone: 'ok' },
              ]}
            />
            <Select label="Équipe" placeholder="Choisir une équipe" options={['Web', 'Mobile']} />
          </Fields>
        ),
      },
      {
        name: 'Combobox',
        use: 'Un choix dans une longue liste, en tapant les premières lettres.',
        Demo: () => (
          <Fields>
            <Combobox
              label="Branche"
              options={BRANCHES}
              placeholder="feat/…"
              hint="Parmi 6 branches."
            />
            <Combobox label="Parent" options={BRANCHES} error="Choisis une branche de release." />
          </Fields>
        ),
      },
      {
        name: 'DateField',
        use: 'Une date tapée au clavier ou choisie dans un calendrier.',
        Demo: () => (
          <Fields>
            <DateField label="Fin du sprint" defaultValue="2026-12-27" min="2026-12-14" />
            <DateField label="Livraison" hint="Vide tant qu’elle n’est pas connue." />
          </Fields>
        ),
      },
      {
        name: 'Checkbox et Switch',
        use: 'Checkbox pour choisir, Switch pour un réglage qui s’applique tout de suite.',
        Demo: () => (
          <div className="flex max-w-[420px] flex-col gap-3">
            <Checkbox label="shop#44" defaultChecked />
            <Checkbox label="Tout le sprint" partial />
            <Switch defaultChecked>Récupérer toutes les 5 minutes</Switch>
            <Switch>Publier les notes de version</Switch>
          </div>
        ),
      },
      {
        name: 'Slider et Stepper',
        use: 'Slider pour un réglage continu, Stepper pour avancer cran par cran.',
        Demo: () => (
          <div className="flex max-w-[420px] flex-col gap-4">
            <Slider label="Volume" defaultValue={40} unit="%" />
            <Row>
              <Stepper
                label="Zoom"
                defaultValue={100}
                min={50}
                max={150}
                step={10}
                unit="%"
                reset={100}
              />
            </Row>
          </div>
        ),
      },
    ],
  },
  {
    id: 'messages',
    title: 'Messages',
    examples: [
      {
        name: 'Status et Tag',
        use: 'Un état en un ou deux mots. La couleur ne vient jamais seule.',
        Demo: () => (
          <Row>
            <Status tone="ok">En ligne</Status>
            <Status tone="warn">À vérifier</Status>
            <Status tone="danger">En panne</Status>
            <Status tone="muted">À faire</Status>
            <Tag>v2.4.0</Tag>
            <Tag tone="ok">Publié</Tag>
            <Counter>12</Counter>
            <Kbd>z</Kbd>
            <Avatar name="Camille Martin" />
            <Avatar />
          </Row>
        ),
      },
      {
        name: 'Notice',
        use: 'Dans la page : ce qui se passe, puis quoi faire. Un seul par écran.',
        Demo: () => (
          <div className="flex flex-col gap-3">
            <Notice
              tone="warn"
              title="2 branches sont en retard."
              action={<Button>Rebaser</Button>}
            >
              release/2.4 a avancé depuis hier.
            </Notice>
            <Notice tone="danger" title="Le dépôt ne répond pas.">
              Vérifie ta connexion, puis relance la récupération.
            </Notice>
          </div>
        ),
      },
      { name: 'Toast', use: 'Confirme un geste et permet de l’annuler.', Demo: ToastDemo },
      { name: 'Dialog', use: 'Seulement pour une suppression définitive.', Demo: DialogDemo },
      {
        name: 'SaveBar',
        use: 'Apparaît au premier changement d’une page de réglages.',
        Demo: () => (
          <SaveBar onDiscard={() => {}} onSave={() => {}}>
            2 changements non enregistrés
          </SaveBar>
        ),
      },
      {
        name: 'EmptyState',
        use: 'Dit qu’il n’y a rien, puis la première chose à faire.',
        Demo: () => (
          <Box>
            <EmptyState
              title="Aucun ticket pour l’instant"
              action={<Button>Créer un ticket</Button>}
            >
              Les tickets de GitHub apparaîtront ici.
            </EmptyState>
          </Box>
        ),
      },
    ],
  },
  {
    id: 'blocs',
    title: 'Blocs et listes',
    examples: [
      {
        name: 'Box et List',
        use: 'Un trait fin, un en-tête, un contenu. Jamais un bloc dans un bloc.',
        Demo: () => (
          <Box title="Systèmes" count={3} flush aside={<Button size="small">Tout relancer</Button>}>
            <List>
              <ListRow
                tone="ok"
                title="Site"
                href="#blocs"
                detail="Répond en 120 ms"
                aside="Il y a 2 min"
              />
              <ListRow
                tone="warn"
                title="E-mails"
                detail="2 envois à relancer"
                aside="Il y a 5 min"
              />
              <ListRow
                tone="ok"
                title="Base de données"
                tags={<Tag>Paris</Tag>}
                detail="Sauvegardée cette nuit"
                aside={
                  <HealthBars label="7 jours" days={['ok', 'ok', 'ok', 'warn', 'ok', 'ok', 'ok']} />
                }
              />
            </List>
          </Box>
        ),
      },
      {
        name: 'Stats et Progress',
        use: 'Deux à six nombres de même nature. La barre accompagne toujours un chiffre.',
        Demo: () => (
          <div className="flex flex-col gap-4">
            <Stats
              label="Tickets"
              items={[
                { label: 'À faire', value: 5 },
                { label: 'Bloqués', value: 1, tone: 'warn' },
                { label: 'Terminés', value: 2, tone: 'ok' },
              ]}
            />
            <Progress
              label="8 points sur 25"
              total={25}
              parts={[
                { value: 5, tone: 'ok' },
                { value: 3, tone: 'warn' },
                { value: 9, tone: 'muted' },
              ]}
            />
          </div>
        ),
      },
      {
        name: 'Tabs',
        use: 'Des contenus de même niveau, un seul visible à la fois.',
        Demo: () => (
          <Tabs
            label="Branche"
            items={[
              { id: 'commits', label: 'Commits', count: 4, content: <p>4 commits à fusionner.</p> },
              { id: 'tickets', label: 'Tickets', count: 1, content: <p>shop#41 est lié.</p> },
            ]}
          />
        ),
      },
      {
        name: 'Accordion',
        use: 'Une liste dont une ligne s’ouvre à la fois.',
        Demo: () => (
          <Box flush>
            <Accordion
              defaultValue="a"
              items={[
                {
                  id: 'a',
                  title: 'feat/search',
                  aside: '3 commits',
                  content: <Button>Rebaser</Button>,
                },
                {
                  id: 'b',
                  title: 'fix/footer',
                  aside: '1 commit',
                  content: <Button>Rebaser</Button>,
                },
              ]}
            />
          </Box>
        ),
      },
      {
        name: 'Drawer',
        use: 'Le détail d’un élément, à droite, sans quitter la page.',
        Demo: DrawerDemo,
      },
    ],
  },
  {
    id: 'instruments',
    title: 'Instruments',
    examples: [
      {
        name: 'Horizon et Figure',
        use: 'Trois à neuf valeurs dans le temps. Un seul par écran, dans une Box screen.',
        Demo: () => (
          <Box screen title="Visites">
            <Figure value={12480} label="visites cette semaine" trend="8 % de plus qu’avant" />
            <Horizon
              unit="visites"
              data={[
                { label: 'Lun', value: 1640 },
                { label: 'Mar', value: 1720 },
                { label: 'Mer', value: 1980 },
                { label: 'Jeu', value: 1510 },
                { label: 'Ven', value: 2240 },
                { label: 'Sam', value: 1890 },
                { label: 'Dim', value: 1500 },
              ]}
            />
          </Box>
        ),
      },
      {
        name: 'Timeline',
        use: 'Une période posée sur l’horizon : fait, en cours, à venir.',
        Demo: () => (
          <Box screen title="Sprint 1">
            <Timeline
              label="Sprint 1, jour 4 sur 10, 5 tickets terminés"
              caption="Aujourd’hui, 2 terminés"
              today={3}
              days={[1, 0, 2, 2, null, null, null, null, null, null].map((value, i) => ({
                label: String(14 + i),
                value,
              }))}
            />
          </Box>
        ),
      },
      {
        name: 'Dial',
        use: 'Le réglage important d’un écran.',
        Demo: () => (
          <div className="max-w-[260px]">
            <Dial label="Portée" unit="km" defaultValue={40} />
          </div>
        ),
      },
    ],
  },
  {
    id: 'bureau',
    title: 'Bureau',
    examples: [
      {
        name: 'WindowBar',
        use: 'La barre d’une fenêtre Tauri : un onglet par projet. Dans ui-react/desktop.',
        Demo: () => (
          <WindowBar
            lights
            addLabel="Ouvrir un projet"
            value="shop"
            onClose={() => {}}
            tabs={[
              { id: 'shop', label: 'shop' },
              { id: 'calc', label: 'calc40k', state: 'busy' },
            ]}
          />
        ),
      },
      {
        name: 'Launch',
        use: 'L’écran d’ouverture d’une app. Dans ui-react/desktop.',
        Demo: () => (
          <Launch
            hero
            title="orbit"
            text="Range tes branches."
            points={['shop', 'calc40k', 'starmap']}
          >
            <Button variant="primary" icon="folder">
              Ouvrir un projet
            </Button>
          </Launch>
        ),
      },
      {
        name: 'Board',
        use: 'Des cartes rangées par étape, à glisser ou à déplacer au clavier.',
        Demo: BoardDemo,
      },
      { name: 'Tree', use: 'Des objets attachés les uns aux autres.', Demo: TreeDemo },
    ],
  },
  {
    id: 'logo',
    title: 'Logo et icônes',
    examples: [
      {
        name: 'Logo',
        use: 'Le crâne à visière, à côté du nom de l’app.',
        Demo: () => (
          <Row>
            <Logo size={64} />
            <Logo name="orbit" />
          </Row>
        ),
      },
      {
        name: 'Icon',
        use: 'Grille de 16, trait de 1,5. Les formes pleines disent la sorte d’un objet.',
        Demo: () => (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
            {(Object.keys(icons) as IconName[]).map((name) => (
              <li key={name} className="flex items-center gap-3 text-sm">
                <Icon name={name} />
                <span className="text-muted">{name}</span>
              </li>
            ))}
          </ul>
        ),
      },
    ],
  },
]
