import { ClientLoginForm } from "@/components/auth/ClientLoginForm"

const WorkshopLogin = () => {
  return (
    <ClientLoginForm
      title="VehicleServicing — Workshop Portal"
      redirectPath="/workshop/dashboard"
    />
  )
}

export default WorkshopLogin