import { FaAws, FaMagento } from 'react-icons/fa6';
import { VscAzure } from 'react-icons/vsc';
import {
  SiAngular, SiAnsible, SiApachecordova, SiBootstrap, SiBurpsuite, SiClaude, SiCrewai, SiCss, SiCursor, SiDatabricks, SiDatadog,
  SiDjango, SiDocker, SiExpress, SiFastapi, SiFigma, SiFlask, SiGithubactions, SiGithubcopilot, SiGooglegemini, SiGrafana, SiHtml5,
  SiHuggingface, SiIonic, SiJavascript, SiJenkins, SiKalilinux, SiKubernetes, SiLangchain, SiLanggraph, SiLaravel, SiMailchimp,
  SiMetasploit, SiModelcontextprotocol, SiMongodb, SiMysql, SiN8N, SiNewrelic, SiNextdotjs, SiNodedotjs, SiOllama, SiOwasp, SiPhp,
  SiPostgresql, SiPrometheus, SiPython, SiQdrant, SiReact, SiRedis, SiShopify, SiSplunk, SiTailwindcss, SiTerraform, SiThreedotjs,
  SiTypescript, SiVuedotjs, SiWebflow, SiWireshark, SiWix, SiWordpress,
} from 'react-icons/si';

const INK = '#202124';
// Skill name -> logo and its color. Skills without an entry show their first letter.
export const logos = {
  JavaScript: [SiJavascript, '#B8860B'], TypeScript: [SiTypescript, '#3178C6'], Python: [SiPython, '#3776AB'], PHP: [SiPhp, '#777BB4'],
  HTML: [SiHtml5, '#E34F26'], CSS: [SiCss, '#663399'],
  LangGraph: [SiLanggraph, '#1C3C3C'], LangChain: [SiLangchain, '#1C3C3C'], 'Claude Agent SDK': [SiClaude, '#D97757'], CrewAI: [SiCrewai, '#FF5A50'],
  MCP: [SiModelcontextprotocol, INK], N8N: [SiN8N, '#EA4B71'], pgvector: [SiPostgresql, '#4169E1'], Qdrant: [SiQdrant, '#DC244C'],
  Claude: [SiClaude, '#D97757'], Gemini: [SiGooglegemini, '#4285F4'], Ollama: [SiOllama, INK], 'Hugging Face': [SiHuggingface, '#C98A00'],
  LangSmith: [SiLangchain, '#1C3C3C'], 'Claude Code': [SiClaude, '#D97757'], Cursor: [SiCursor, INK], 'GitHub Copilot': [SiGithubcopilot, INK],
  React: [SiReact, '#149ECA'], 'Next.js': [SiNextdotjs, INK], Vue: [SiVuedotjs, '#3FA97A'], Angular: [SiAngular, '#DD0031'],
  'Tailwind CSS': [SiTailwindcss, '#0891B2'], 'Three.js': [SiThreedotjs, INK], Bootstrap: [SiBootstrap, '#7952B3'],
  Wordpress: [SiWordpress, '#21759B'], Shopify: [SiShopify, '#5E8E3E'], Webflow: [SiWebflow, '#146EF5'], Wix: [SiWix, INK], Magento: [FaMagento, '#EE672F'],
  Cordova: [SiApachecordova, INK], Ionic: [SiIonic, '#3880FF'], 'React Native': [SiReact, '#149ECA'],
  'Node.js': [SiNodedotjs, '#5FA04E'], Express: [SiExpress, INK], Django: [SiDjango, '#092E20'], Laravel: [SiLaravel, '#FF2D20'],
  FastAPI: [SiFastapi, '#009688'], Flask: [SiFlask, INK], MySQL: [SiMysql, '#4479A1'], MongoDB: [SiMongodb, '#47A248'], Redis: [SiRedis, '#DC382D'],
  AWS: [FaAws, '#C77700'], Azure: [VscAzure, '#0078D4'], Docker: [SiDocker, '#2496ED'], Kubernetes: [SiKubernetes, '#326CE5'], 'CI/CD': [SiGithubactions, '#2088FF'],
  Terraform: [SiTerraform, '#844FBA'], Jenkins: [SiJenkins, '#D24939'], Grafana: [SiGrafana, '#F46800'], Prometheus: [SiPrometheus, '#E6522C'],
  Ansible: [SiAnsible, INK], DataDog: [SiDatadog, '#632CA6'], NewRelic: [SiNewrelic, '#1CA06B'], DataBrick: [SiDatabricks, '#FF3621'],
  Splunk: [SiSplunk, INK], Wireshark: [SiWireshark, '#1679A7'], Metasploit: [SiMetasploit, '#2596CD'], 'Burp Suite': [SiBurpsuite, '#FF6633'],
  'OWASP ZAP': [SiOwasp, INK], 'Kali Linux': [SiKalilinux, '#557C94'], Figma: [SiFigma, '#F24E1E'], Mailchimp: [SiMailchimp, INK],
};

// The same logo as a canvas path, for the wall in the 3D lab.
export function logoShape(name) {
  const [Icon, color] = logos[name];
  const { attr, children } = Icon({}).props;
  const [, , width, height] = attr.viewBox.split(' ').map(Number);
  return { paths: [].concat(children).map((c) => c.props.d).filter(Boolean), width, height, color };
}
