// audit-product-data.mjs
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// Patterns that suggest dispensary/in-store availability
const DISPENSARY_PATTERNS = [
  /find (it |us )?in stores/i,
  /store locator/i,
  /find a (dispensary|retailer|store) near you/i,
  /available at (dispensaries|retailers|select stores)/i,
  /where to buy/i,
  /in-store only/i,
  /visit a dispensary/i,
]

// Patterns that suggest direct-to-consumer shipping
const SHIPPING_PATTERNS = [
  /ships? (directly )?to your door/i,
  /free shipping/i,
  /ships? nationwide/i,
  /online only/i,
  /direct[- ]to[- ]consumer/i,
  /add to cart/i,
]

// THC/CBD mg or % mentions — broad net, expect noise
const THC_PATTERN = /(\d+(\.\d+)?)\s*mg\s*(of\s*)?(delta[- ]?9\s*)?thc/i
const CBD_PATTERN = /(\d+(\.\d+)?)\s*mg\s*(of\s*)?cbd/i
const THC_PERCENT_PATTERN = /(\d+(\.\d+)?)\s*%\s*thc/i
const CBD_PERCENT_PATTERN = /(\d+(\.\d+)?)\s*%\s*cbd/i

function findMatches(text, patterns) {
  const found = []
  for (const p of patterns) {
    const m = text.match(p)
    if (m) found.push(m[0].trim())
  }
  return found
}

function extractFirst(text, pattern) {
  const m = text.match(pattern)
  return m ? m[0].trim() : ''
}

async function fetchPageText(url) {
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (LIFTD+ data audit)' }
    })
    if (!res.ok) return { ok: false, status: res.status, text: '' }
    const html = await res.text()
    // Strip tags crudely to get visible-ish text — good enough for pattern matching
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
    return { ok: true, status: res.status, text }
  } catch (err) {
    return { ok: false, status: 'ERROR', text: '', error: err.message }
  }
}

async function main() {
  const { data: products, error } = await supabase
    .schema('private')
    .from('brand_products')
    .select('id, name, buy_url, thc_mg, cbd_mg, ships_nationally, available_at_dispensaries')
    .not('buy_url', 'is', null)

  if (error) throw error

  console.log(`Auditing ${products.length} products...`)

  const results = []
  for (const p of products) {
    const page = await fetchPageText(p.buy_url)

    const dispensaryMatches = page.ok ? findMatches(page.text, DISPENSARY_PATTERNS) : []
    const shippingMatches = page.ok ? findMatches(page.text, SHIPPING_PATTERNS) : []
    const thcMgMatch = page.ok ? extractFirst(page.text, THC_PATTERN) : ''
    const cbdMgMatch = page.ok ? extractFirst(page.text, CBD_PATTERN) : ''
    const thcPctMatch = page.ok ? extractFirst(page.text, THC_PERCENT_PATTERN) : ''
    const cbdPctMatch = page.ok ? extractFirst(page.text, CBD_PERCENT_PATTERN) : ''

    results.push({
      id: p.id,
      name: p.name,
      url: p.buy_url,
      page_status: page.status,
      db_thc_mg: p.thc_mg ?? '',
      detected_thc_mg_text: thcMgMatch,
      detected_thc_pct_text: thcPctMatch,
      db_cbd_mg: p.cbd_mg ?? '',
      detected_cbd_mg_text: cbdMgMatch,
      detected_cbd_pct_text: cbdPctMatch,
      db_ships_nationally: p.ships_nationally,
      detected_shipping_language: shippingMatches.join(' | '),
      db_available_at_dispensaries: p.available_at_dispensaries,
      detected_dispensary_language: dispensaryMatches.join(' | '),
    })

    console.log(`Checked: ${p.name} (${page.status})`)
    await new Promise(r => setTimeout(r, 400)) // polite delay
  }

  const headers = Object.keys(results[0])
  const csv = [
    headers.join(','),
    ...results.map(r =>
      headers.map(h => `"${String(r[h]).replace(/"/g, '""')}"`).join(',')
    )
  ].join('\n')

  fs.writeFileSync('product-data-audit.csv', csv)
  console.log(`\nDone. Results written to product-data-audit.csv`)
  console.log(`Review each row manually — this flags candidates, it does not confirm accuracy.`)
}

main()
