import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextRequest, NextResponse } from 'next/server'

const LOGO_BUCKET = 'trainer-logos'

export async function POST(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { error: 'Invalid form data', code: 'INVALID_FORM_DATA' },
      { status: 400 }
    )
  }

  const file = formData.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: 'No file provided', code: 'VALIDATION_ERROR' },
      { status: 400 }
    )
  }

  if (!file.type.startsWith('image/')) {
    return NextResponse.json(
      { error: 'File must be an image', code: 'VALIDATION_ERROR' },
      { status: 400 }
    )
  }

  // Admin client bypasses storage RLS — trainer-logos bucket policies are not
  // part of Increment 1 setup. Path is scoped to the authenticated trainer id.
  const admin = createAdminClient()
  const ext = file.name.includes('.') ? file.name.split('.').pop() : 'png'
  const path = `${trainerId}/logo-${Date.now()}.${ext}`

  const { error: uploadError } = await admin.storage
    .from(LOGO_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: true })

  if (uploadError) {
    return NextResponse.json(
      { error: 'Failed to upload logo', code: 'UPLOAD_ERROR' },
      { status: 500 }
    )
  }

  const {
    data: { publicUrl },
  } = admin.storage.from(LOGO_BUCKET).getPublicUrl(path)

  const supabase = await createClient()
  const { error: updateError } = await supabase
    .from('trainers')
    .update({ logo_url: publicUrl })
    .eq('id', trainerId)

  if (updateError) {
    return NextResponse.json(
      { error: 'Failed to update trainer', code: 'UPDATE_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: { logo_url: publicUrl } })
}
