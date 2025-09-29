import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { operation, table, data, id } = await req.json()

    let result;

    switch (operation) {
      case 'insert':
        result = await supabase
          .from(table)
          .insert([data])
          .select()
        break;

      case 'update':
        result = await supabase
          .from(table)
          .update(data)
          .eq('id', id)
          .select()
        break;

      case 'delete':
        result = await supabase
          .from(table)
          .delete()
          .eq('id', id)
        break;

      case 'select':
        if (data?.user_id) {
          result = await supabase
            .from(table)
            .select('*')
            .eq('user_id', data.user_id)
            .order('created_at', { ascending: false })
        } else {
          result = await supabase
            .from(table)
            .select('*')
            .order('created_at', { ascending: false })
        }
        break;

      default:
        return new Response(
          JSON.stringify({ error: 'Invalid operation' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }

    if (result.error) {
      console.error('Database error:', result.error)
      return new Response(
        JSON.stringify({ error: 'Database operation failed', details: result.error.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: result.data 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Function error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})