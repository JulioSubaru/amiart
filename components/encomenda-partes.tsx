"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { ImageIcon, Lock } from "lucide-react"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"
import { perfilCompleto, useConta, type Perfil } from "@/lib/conta"
import { notificar } from "@/lib/notificar"
import { FormPerfil } from "@/components/form-perfil"
import {
  FileInput, FileInputDropzone, FileInputDropzoneIcon, FileInputItem, FileInputItemRemove,
  FileInputList, FileInputTrigger, formatFileSize,
} from "@/components/ui/keyframery-file-input"

export const MAX_FOTOS = 5
const MAX_TAMANHO = 5 * 1024 * 1024
const VALIDADE_LINK = 60 * 60 * 24 * 30 // 30 dias
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif" }

type PerfilOk = Perfil & { username: string; nome: string; nascimento: string; cidade: string }

// Só mostra o formulário de encomenda para quem tem conta com os dados completos.
export function PortaoConta({ voltar, children }: {
  voltar: string
  children: (ctx: { session: Session; perfil: PerfilOk }) => ReactNode
}) {
  const conta = useConta()
  const v = encodeURIComponent(voltar)

  if (conta.estado === "carregando") return <p role="status" className="text-sm">Verificando sua conta…</p>
  if (conta.estado === "deslogado") {
    return (
      <div className="space-y-3">
        <p className="flex items-start gap-2 text-sm">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          Para encomendar, crie sua conta. Assim a mensagem já chega ao ateliê com seu nome, idade e cidade.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/cadastro?voltar=${v}`} className="rounded-full bg-primary px-5 py-2.5 font-bold text-primary-foreground">Criar conta</Link>
          <Link href={`/entrar?voltar=${v}`} className="rounded-full border-2 border-primary px-5 py-2 font-bold">Já tenho conta</Link>
        </div>
      </div>
    )
  }
  if (!conta.perfil?.username) {
    return (
      <div className="space-y-3">
        <p className="text-sm">Falta terminar seu cadastro (escolher o usuário).</p>
        <Link href={`/cadastro?voltar=${v}`} className="inline-block rounded-full bg-primary px-5 py-2.5 font-bold text-primary-foreground">Continuar cadastro</Link>
      </div>
    )
  }
  if (!perfilCompleto(conta.perfil)) {
    return (
      <div className="space-y-3">
        <p className="text-sm">Complete seus dados uma vez para encomendar:</p>
        <FormPerfil inicial={conta.perfil} textoBotao="Salvar e continuar" />
      </div>
    )
  }
  return <>{children({ session: conta.session, perfil: conta.perfil })}</>
}

// Campo para anexar fotos de referência
export function CampoFotos({ fotos, onChange, disabled }: { fotos: File[]; onChange: (f: File[]) => void; disabled?: boolean }) {
  const [aviso, setAviso] = useState("")
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">Fotos de referência <span className="font-normal text-muted-foreground">(opcional)</span></p>
      <FileInput
        name="referencias"
        multiple
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        maxFiles={MAX_FOTOS}
        maxSize={MAX_TAMANHO}
        disabled={disabled}
        onValueChange={value => {
          const novas = value.length - fotos.length
          onChange(value)
          setAviso("")
          if (novas > 0) notificar(novas === 1 ? "Foto adicionada." : `${novas} fotos adicionadas.`)
          else if (novas < 0) notificar("Foto removida.", "info")
        }}
        onReject={rejected => {
          const motivos = rejected.flatMap(r => r.reasons as string[])
          const msg = motivos.includes("too-many-files")
            ? `No máximo ${MAX_FOTOS} fotos. Remova uma para adicionar outra.`
            : "Use fotos JPG, PNG, WEBP ou HEIC de até 5 MB."
          setAviso(msg)
          notificar(msg, "erro")
        }}
      >
        <FileInputDropzone className="bg-white/60">
          {zone => (
            <>
              <FileInputDropzoneIcon />
              <p className="font-medium text-foreground">
                {zone.dragReject ? "Só fotos" : zone.dragAccept ? "Solte para adicionar" : "Arraste fotos aqui"}
              </p>
              <p role="status" className="mb-3 text-[12px] text-muted-foreground">
                {aviso || `JPG, PNG, WEBP ou HEIC · até ${MAX_FOTOS} fotos de 5 MB`}
              </p>
              <FileInputTrigger>Escolher fotos</FileInputTrigger>
            </>
          )}
        </FileInputDropzone>
        <FileInputList aria-label="Fotos de referência">
          <FileInputItem>
            {({ file }) => (
              <>
                <span className="grid size-8 shrink-0 place-items-center rounded-[7px] bg-muted text-muted-foreground">
                  <ImageIcon className="size-4" />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate font-medium">{file.name}</span>
                  <span className="text-[11px] leading-3 text-muted-foreground tabular-nums">{formatFileSize(file.size)}</span>
                </span>
                <FileInputItemRemove aria-label={`Remover ${file.name}`} />
              </>
            )}
          </FileInputItem>
        </FileInputList>
      </FileInput>
      <p className="mt-2 text-xs text-muted-foreground">As fotos vão como link na mensagem e ficam disponíveis para o ateliê por 30 dias.</p>
    </div>
  )
}

// Envia as fotos para a pasta da pessoa e devolve links assinados (30 dias)
export async function enviarFotos(uid: string, fotos: File[]): Promise<string[]> {
  if (!supabase || fotos.length === 0) return []
  const links: string[] = []
  for (const foto of fotos) {
    const caminho = `${uid}/${crypto.randomUUID()}.${EXT[foto.type] ?? "jpg"}`
    const { error } = await supabase.storage.from("referencias").upload(caminho, foto, { contentType: foto.type, upsert: false })
    if (error) throw error
    const { data, error: e2 } = await supabase.storage.from("referencias").createSignedUrl(caminho, VALIDADE_LINK)
    if (e2 || !data) throw e2 ?? new Error("sem link")
    links.push(data.signedUrl)
  }
  return links
}
