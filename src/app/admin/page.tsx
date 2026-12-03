import Workspace from "../components/Workspace";
import ExperienceShell from "../components/ExperienceShell";
import Link from "next/link";
import { legacyBookingEnabled } from "../../lib/booking-policy";
export default function AdminPage(){return legacyBookingEnabled?<Workspace/>:<ExperienceShell variant="professional" eyebrow="Gestão" title="Agenda indisponível" description="A agenda por estabelecimento ainda não está habilitada."><Link href="/painel/configuracao" className="ui-primary">Gerenciar estabelecimento</Link></ExperienceShell>;}
