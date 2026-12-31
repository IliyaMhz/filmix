import { useContext } from 'react'
import { LibraryContext } from '../context/libraryContext.js'

export const useLibrary = () => useContext(LibraryContext)