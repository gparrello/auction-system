declare module 'react-dropzone' {
  import { ComponentType } from 'react'

  interface DropzoneOptions {
    onDrop: (acceptedFiles: File[]) => void
    accept?: Record<string, string[]>
    maxFiles?: number
    multiple?: boolean
    disabled?: boolean
  }

  interface DropzoneProps extends DropzoneOptions {
    children: (props: {
      getRootProps: () => any
      getInputProps: () => any
      isDragActive: boolean
      isDragAccept: boolean
      isDragReject: boolean
    }) => React.ReactNode
  }

  const Dropzone: ComponentType<DropzoneProps>
  export default Dropzone
}