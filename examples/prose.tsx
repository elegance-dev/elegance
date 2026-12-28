import { CodeBlock } from "@/components/elegance/code-block";
import { Image } from "@/components/elegance/image";
import { Prose } from "@/components/elegance/prose";

export default function ProseDemo() {
  return (
    <Prose size="lg" className="w-full max-w-160">
      <h1>A year without a plow</h1>
      <p>
        Last January we stopped turning the soil on the north fields. The rye went straight into the stubble, and most
        of our <a href="#neighbors">neighbors</a> gave it <em>one season at most</em>.
      </p>
      <Image src="/demo/hills.svg" alt="Green hills under a pale sky" ratio={2} caption="The north fields in March" />
      <h2>What changed</h2>
      <p>
        The ground holds water for about nine days longer. We also drive less, which shows in the{" "}
        <strong>diesel bill</strong> more than anywhere else.
      </p>
      <ul>
        <li>Two passes with the tractor instead of six</li>
        <li>
          A cover crop from September:
          <ul>
            <li>clover on the hill</li>
            <li>oats near the stream</li>
          </ul>
        </li>
        <li>No bare soil in winter</li>
      </ul>
      <blockquote>
        <p>You will miss the smell of a turned field. You will not miss the dust.</p>
      </blockquote>
      <h3>The numbers so far</h3>
      <table>
        <thead>
          <tr>
            <th>Field</th>
            <th>2025</th>
            <th>2026</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>North, rye</td>
            <td>4.1 t</td>
            <td>4.4 t</td>
          </tr>
          <tr>
            <td>Hill, barley</td>
            <td>3.8 t</td>
            <td>3.5 t</td>
          </tr>
        </tbody>
      </table>
      <p>The barley had a wet spring. We count again in August.</p>
    </Prose>
  );
}

export function HelpPage() {
  return (
    <Prose className="w-full max-w-140">
      <h2>Move the door sensor to a new hub</h2>
      <p>
        You need the old hub for this, and about ten minutes. Hold the button until the light turns white, then run{" "}
        <code>hub pair</code> on the new one.
      </p>
      <CodeBlock language="bash" code={"hub pair --name front-door --keep-history"} />
      <ol>
        <li>Open the sensor and take the battery out.</li>
        <li>Wait until the old hub shows it as away.</li>
        <li>Put the battery back within five meters of the new hub.</li>
      </ol>
      <h3>If it does not appear</h3>
      <p>Check that both hubs run version 4.2 or later. Older ones do not pass on the key.</p>
    </Prose>
  );
}
