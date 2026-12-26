import { Prose } from '@industrieh/ui-react/docs'

export default function ProseMarkdownExample() {
  return (
    <Prose>
      <h2>Limits</h2>
      <p>
        A project on the <strong>free</strong> plan has these. Past one of them, <code>deploy</code>{' '}
        says so.
      </p>
      <table>
        <thead>
          <tr>
            <th>What</th>
            <th>Free</th>
            <th>Team</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Projects</td>
            <td>3</td>
            <td>No limit</td>
          </tr>
          <tr>
            <td>Size of a site</td>
            <td>100 MB</td>
            <td>2 GB</td>
          </tr>
        </tbody>
      </table>
      <h3>To have more</h3>
      <ol>
        <li>Open the settings of the project.</li>
        <li>
          Choose <a href="#/components/prose">a plan</a>. The change is immediate.
        </li>
      </ol>
      <pre>
        <code>{'plan: team\nregion: paris'}</code>
      </pre>
    </Prose>
  )
}
