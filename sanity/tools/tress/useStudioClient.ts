import { useClient } from "sanity"
import { apiVersion } from "../../env"

export const useStudioClient = () => useClient({ apiVersion })
