import { ClientLoginForm } from "@/components/auth/ClientLoginForm"

const ClientLogin = () => {
  return (
    <ClientLoginForm
      title="VehicleServicing — Client Portal"
      redirectPath="/client/dashboard"
    />
  )
}

export default ClientLogin