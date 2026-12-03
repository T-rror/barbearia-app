import Workspace from "../components/Workspace";
import TenantOperations from "../components/TenantOperations";
import { legacyBookingEnabled } from "../../lib/booking-policy";
export default function AdminPage(){return legacyBookingEnabled?<Workspace/>:<TenantOperations/>;}
