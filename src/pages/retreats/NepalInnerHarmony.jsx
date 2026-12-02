import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import EnquiryPrivacy from '../../components/EnquiryPrivacy'
import { useSEO } from '../../hooks/useSEO'
import { NEPAL_RETREAT as retreat } from '../../data/nepalRetreat'
import { NEPAL_IMAGES as images } from '../../data/nepalImages'
import './nepal-inner-harmony.css'

const WEB3FORMS_ACCESS_KEY = 'a4bcce53-4a1d-4217-93b6-30b9d714bbdd'
const canonical = 'https://www.himalayanserenitytravel.com/retreats/nepal-inner-harmony'
const schema = {
  '@context': 'https://schema.org', '@type': 'TouristTrip', name: retreat.title, url: canonical,
  description: 'Proposed 7-day / 6-night wellness, culture and creative journey through Kathmandu Valley and Pokhara. Dates, pricing and suppliers are unconfirmed; interest registration is not a booking.',
  touristType: 'Wellness, living culture and mindful creativity',
  itinerary: { '@type': 'ItemList', itemListElement: retreat.days.map((day, index) => ({
    '@type': 'ListItem', position: index + 1, name: `Day ${index + 1} — ${day.title}: ${day.location}`,
  })) },
}
const highlightImages = [images.sunrise, images.sacred, images.lake, images.cooking, images.painting]
const dayImages = [images.arrival, images.sacred, images.lake, images.cooking, images.heritage, images.painting, images.sunrise]

function RetreatPhoto({ photo, sizes, hero = false, className = '' }) {
  const image = <img src={photo.src} srcSet={photo.srcSet} sizes={sizes} width={photo.width} height={photo.height}
    alt={photo.alt} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined}
    decoding="async" className={className} />
  return hero ? <picture><source media="(max-width: 560px)" srcSet={images.heroMobile.srcSet} sizes="100vw" width={images.heroMobile.width} height={images.heroMobile.height} />{image}</picture> : image
}

const initialForm = { name: '', email: '', country: '', season: '', travellers: '', message: '' }

export default function NepalInnerHarmony() {
  useSEO({ title: 'Nepal Wellness Retreat | 7-Day Culture & Creative Journey',
    description: 'Explore a proposed 7-day Nepal wellness retreat in Kathmandu and Pokhara, with gentle yoga, sacred traditions, Nepali cooking and mindful acrylic painting. Register your interest.',
    canonical, schema, image: images.sunrise.src })
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('idle')
  const submissionInFlight = useRef(false)
  const change = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }))
  const handleSubmit = async event => {
    event.preventDefault()
    if (submissionInFlight.current || status === 'success') return
    submissionInFlight.current = true
    setStatus('loading')
    try {
      const payload = {
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: 'Nepal Inner Harmony — Registration of Interest', from_name: form.name,
        name: form.name, email: form.email, country: form.country,
        enquiry_type: 'nepal-inner-harmony-interest', retreat: retreat.title,
        preferred_travel_month_or_season: form.season, number_of_interested_travellers: form.travellers,
        message: form.message, botcheck: '',
      }
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload),
      })
      const result = await response.json()
      setStatus(response.ok && result.success ? 'success' : 'error')
    } catch { setStatus('error') } finally { submissionInFlight.current = false }
  }
  return <div className="nepal-retreat">
    <Navbar activePage="international-retreats" />
    <main>
      <header className="nepal-hero">
        <RetreatPhoto photo={images.hero} sizes="100vw" hero className="nepal-hero-photo" />
        <div className="nepal-hero-shade" aria-hidden="true" />
        <div className="nepal-wrap nepal-hero-content">
          <Link to="/international-retreats" className="nepal-back">Explore our retreat collection</Link>
          <p className="nepal-eyebrow">International Retreat Collection · Nepal</p>
          <h1>Nepal — The Art of Inner Harmony</h1>
          <p className="nepal-subtitle">{retreat.subtitle}</p>
          <p className="nepal-intro">A boutique Himalayan journey through restorative wellness, living Nepali traditions and mindful creative expression, from Kathmandu’s sacred heritage to Pokhara’s tranquil lakeside landscapes.</p>
          <ul className="nepal-meta" aria-label="Proposed retreat at a glance">
            <li>7 Days / 6 Nights</li><li>Kathmandu &amp; Pokhara</li><li>Proposed group: 6–10 guests</li><li>Upcoming · Departure dates to be announced</li>
          </ul>
          <p className="nepal-eyebrow">Upcoming Nepal Retreat — Register Your Interest</p>
          <div className="nepal-actions" data-floating-avoid>
            <a href="#interest" className="nepal-button">Register Your Interest</a>
            <a href="#journey" className="nepal-text-link">Explore the Journey</a>
          </div>
          <p className="nepal-notice">{retreat.notice}</p>
        </div>
      </header>
      <nav className="nepal-chapters" aria-label="Nepal retreat sections"><div className="nepal-wrap"><a href="#journey">The Journey</a><a href="#experiences">Experiences</a><a href="#itinerary">Day by Day</a><a href="#stays">Your Stay</a><a href="#interest">Register Your Interest</a></div></nav>
      <section id="journey" className="nepal-section nepal-wrap" aria-labelledby="journey-title">
        <div className="nepal-journey-grid"><div className="nepal-journey-copy">
          <p className="nepal-eyebrow">The Journey</p><h2 id="journey-title">Where Stillness Meets Discovery</h2>
          <p className="nepal-lead">Gentle wellness, sacred heritage and the quiet pleasure of making something by hand. This proposed programme balances meaningful cultural encounters, local food traditions and mindful creativity with a slower pace of travel.</p>
          <p>Alongside our signature Kumaon retreats, this supplementary international journey explores Kathmandu Valley and Pokhara. The programme is under development; no departure, accommodation or supplier is confirmed.</p>
        </div><figure className="nepal-quiet-frame"><RetreatPhoto photo={images.quiet} sizes="(max-width: 700px) calc(100vw - 40px), 400px" /><figcaption>A quieter rhythm, rooted in living traditions.</figcaption></figure></div>
        <figure className="nepal-journey-photo"><RetreatPhoto photo={images.valley} sizes="(max-width: 1208px) calc(100vw - 48px), 1160px" /><figcaption>Living heritage in the Kathmandu Valley. The programme and arrangements remain proposed.</figcaption></figure>
        <ol className="nepal-route"><li>Kathmandu Valley<span>Nights 1 &amp; 2 · Arrival &amp; sacred culture</span></li><li>Pokhara<span>Nights 3 &amp; 4 · Lakeside wellness &amp; cooking</span></li><li>Kathmandu Valley<span>Nights 5 &amp; 6 · Painting, reflection &amp; farewell</span></li></ol>
      </section>
      <section id="experiences" className="nepal-band" aria-labelledby="highlights-title"><div className="nepal-wrap nepal-section">
        <p className="nepal-eyebrow">The Retreat Experience</p><h2 id="highlights-title">Culture, Quiet &amp; Creative Expression</h2>
        <div className="nepal-highlights">{retreat.highlights.map(([title, copy], index) => <article key={title}><RetreatPhoto photo={highlightImages[index]} sizes="(max-width: 560px) calc(100vw - 40px), (max-width: 900px) calc((100vw - 104px) / 2), 362px" className="nepal-highlight-photo" /><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </div></section>
      <section className="nepal-section nepal-wrap nepal-signature" aria-labelledby="signature-title"><figure><RetreatPhoto photo={images.painting} sizes="(max-width: 700px) calc(100vw - 40px), 55vw" /><figcaption>Creative inspiration from Nepal · Proposed Kathmandu workshop; teacher availability and venue to be confirmed</figcaption></figure><div><p className="nepal-eyebrow">Day 6 · Kathmandu · Mindful Creativity</p><h2 id="signature-title">The Art of Stillness</h2><p>A proposed private acrylic painting workshop with a Kathmandu-based teacher: time to observe, explore composition, sketch, mix colour and create on canvas. The owner has identified the teacher; availability, venue and final arrangements still require confirmation.</p><p>No previous painting experience is required. Canvas, acrylic paints and brushes are proposed inclusions.</p><a className="nepal-text-link" href="#itinerary">Explore the seven-day journey</a></div></section>
      <section id="itinerary" className="nepal-section nepal-wrap" aria-labelledby="itinerary-title">
        <p className="nepal-eyebrow">Seven Days, A Gentler Rhythm</p><h2 id="itinerary-title">Your Proposed Journey, Day by Day</h2>
        <p>7 days / 6 nights: Kathmandu Valley on Nights 1, 2, 5 and 6 (4 proposed nights); Pokhara on Nights 3 and 4 (2 proposed nights). The sequence may change with flight operations, weather, access and supplier availability.</p>
        <p className="nepal-photo-context">Photographs offer a sense of place and experience; they do not identify confirmed accommodation, hosts, artists or a retreat departure.</p>
        <div className="nepal-days">{retreat.days.map((day, index) => <article key={day.title} className="nepal-day">
          <figure className="nepal-day-visual"><RetreatPhoto photo={dayImages[index]} sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 47vw, 560px" className="nepal-day-photo" /></figure>
          <div className="nepal-day-copy"><p className="nepal-eyebrow">Day 0{index + 1}</p><h3>{day.title}</h3><p className="nepal-location">{day.location}</p><ul>{day.items.map(item => <li key={item}>{item}</li>)}</ul>{day.note && <p className="nepal-day-note">{day.note}</p>}
          <p className="nepal-day-meta"><strong>{day.stay ? `Overnight: ${day.stay}` : 'Departure day · No overnight'}</strong><span>Meals: {day.meals}</span></p></div>
        </article>)}</div>
      </section>
      <section id="stays" className="nepal-band" aria-labelledby="stays-title"><div className="nepal-wrap nepal-section">
        <p className="nepal-eyebrow">Where You Rest</p><h2 id="stays-title">Your Stay, Thoughtfully Curated</h2>
        <div className="nepal-columns"><article><h3>Kathmandu Valley</h3><p className="nepal-eyebrow">4 proposed nights · Nights 1, 2, 5 &amp; 6</p><p>Intimate, heritage-inspired boutique accommodation, with comfort and space for quiet reflection.</p></article><article><h3>Pokhara</h3><p className="nepal-eyebrow">2 proposed nights · Nights 3 &amp; 4</p><p>Comfortable garden or lakeside boutique accommodation suited to wellness sessions and quiet relaxation.</p></article></div>
        <p>Accommodation is proposed and subject to final supplier confirmation. No specific hotel has been contracted or allocated.</p>
      </div></section>
      <section className="nepal-section nepal-wrap" aria-labelledby="included-title">
        <p className="nepal-eyebrow">Proposed Inclusions</p><h2 id="included-title">What’s Planned for Your Journey</h2>
        <p>These are proposed services, subject to final supplier confirmation and the eventual written offer; they are not currently booked.</p>
        <ul className="nepal-inclusions">{retreat.included.map(item => <li key={item}>{item}</li>)}</ul>
        <h3 className="nepal-exclusions-title">Not Included</h3><ul className="nepal-inclusions">{retreat.excluded.map(item => <li key={item}>{item}</li>)}</ul>
      </section>
      <section className="nepal-band" aria-labelledby="practical-title"><div className="nepal-section nepal-wrap">
        <p className="nepal-eyebrow">Before You Travel</p><h2 id="practical-title">The Practical Details</h2>
        <div className="nepal-practical">{retreat.practical.map(([title, copy]) => <article key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </div></section>
      <section id="interest" className="nepal-section nepal-wrap" aria-labelledby="interest-title">
        <div className="nepal-registration"><div><p className="nepal-eyebrow">An Invitation to Explore</p><h2 id="interest-title">Interested in Joining This Journey?</h2>
          <p>We’re exploring interest in an intimate Nepal wellness retreat. Share your preferences and we’ll contact you when proposed departure arrangements and pricing are available.</p>
          <p className="nepal-notice">{retreat.notice}</p><p>No departure is guaranteed. Registration does not reserve a place. No payment is required.</p>
        </div><div>
          {status === 'success' ? <div role="status" className="nepal-form-result"><h3>Thank you for your interest</h3><p>We’ll contact you when proposed arrangements and pricing are available. This is not a booking or a reservation, and no departure is guaranteed.</p></div> :
          <form onSubmit={handleSubmit} aria-label="Nepal retreat interest registration" aria-describedby="nepal-form-notice" aria-busy={status === 'loading'}>
            <p id="nepal-form-notice">Interest registration only · No payment · No place reserved</p>
            <fieldset disabled={status === 'loading'} className="nepal-fields">
              <legend className="sr-only">Your travel preferences</legend>
              <label htmlFor="nepal-name">Name<input id="nepal-name" name="name" autoComplete="name" required value={form.name} onChange={change} /></label>
              <label htmlFor="nepal-email">Email<input id="nepal-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={change} /></label>
              <label htmlFor="nepal-country">Country<input id="nepal-country" name="country" autoComplete="country-name" required value={form.country} onChange={change} /></label>
              <label htmlFor="nepal-season">Preferred travel month or season<input id="nepal-season" name="season" placeholder="For example, October–November" value={form.season} onChange={change} /></label>
              <label htmlFor="nepal-travellers">Number of interested travellers<input id="nepal-travellers" name="travellers" type="number" min="1" step="1" required value={form.travellers} onChange={change} /></label>
              <label htmlFor="nepal-message">Message (optional)<textarea id="nepal-message" name="message" rows="4" value={form.message} onChange={change} /></label>
              <button type="submit" className="nepal-button">{status === 'loading' ? 'Sending…' : 'Register Your Interest'}</button>
            </fieldset>
            {status === 'error' && <p role="alert">We couldn’t send your registration. Please try again or <Link to="/contact?expedition=nepal-inner-harmony-interest">contact our team about Nepal</Link>.</p>}
            <EnquiryPrivacy />
          </form>}
        </div></div>
      </section>
      <section className="nepal-final nepal-band" aria-labelledby="final-title"><div className="nepal-wrap nepal-section" data-floating-avoid>
        <p className="nepal-eyebrow">More Than a Journey</p><h2 id="final-title">Make Room for Something Meaningful</h2><p>Seven days of mindful discovery, living culture and creative expression in Nepal.</p>
        <a href="#interest" className="nepal-button">Register Your Interest</a><p>No payment required. Not a booking. Dates and arrangements remain unconfirmed.</p>
      </div></section>
    </main><Footer />
  </div>
}
