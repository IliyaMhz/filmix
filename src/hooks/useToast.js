import { useContext } from 'react'
import { ToastContext } from '../context/toastContext.js'

export const useToast = () => useContext(ToastContext)