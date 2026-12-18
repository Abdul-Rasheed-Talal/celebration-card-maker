import React, { useState } from "react";

const cardBox: React.CSSProperties = {
  padding: "18px 20px",
  borderRadius: 10,
  border: "1px solid rgba(128, 128, 128, 0.28)",
  marginBottom: 16,
  lineHeight: 1.65,
};

const stepBadge: React.CSSProperties = {
  display: "inline-block",
  padding: "2px 10px",
  borderRadius: 999,
  background: "#0F6B62",
  color: "#FFFFFF",
  fontSize: 12,
  fontWeight: 700,
  marginBottom: 8,
};

const tipBox: React.CSSProperties = {
  padding: "12px 14px",
  borderRadius: 8,
  background: "rgba(15, 107, 98, 0.1)",
  border: "1px solid rgba(15, 107, 98, 0.35)",
  marginTop: 10,
  fontSize: 13.5,
};

const warnBox: React.CSSProperties = {
  padding: "12px 14px",
  borderRadius: 8,
  background: "rgba(217, 119, 6, 0.1)",
  border: "1px solid rgba(217, 119, 6, 0.35)",
  marginTop: 10,
  fontSize: 13.5,
};

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: 10,
  fontSize: 13.5,
};

const cellStyle: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "1px solid rgba(128, 128, 128, 0.25)",
  textAlign: "left",
};

function EnglishGuide() {
  return (
    <>
      <div style={{ marginBottom: 22 }}>
        <div
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: 999,
            background: "rgba(15, 107, 98, 0.14)",
            color: "#0F6B62",
            fontWeight: 700,
            fontSize: 12,
            marginBottom: 8,
          }}
        >
          QUICKCARDS TEAM GUIDE
        </div>
        <h1 style={{ margin: "0 0 8px", fontSize: 26, lineHeight: 1.25 }}>
          How to Upload a Card or Ad Template (Step-by-Step)
        </h1>
        <p style={{ margin: 0, opacity: 0.82 }}>
          No technical skills needed. Follow these 5 simple steps to upload a PNG/JPG design, make
          its text &amp; photo editable for visitors, add SEO details, and publish it live to{" "}
          <strong>quickcards.bytellia.com</strong>.
        </p>
      </div>

      <div style={cardBox}>
        <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>The 5-Step Flow at a Glance</h2>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>Prepare your PNG image</strong> (background + artwork only — do <em>not</em>{" "}
            bake editable words into the image).
          </li>
          <li>
            <strong>Tab 1 (Design &amp; Artwork):</strong> Enter title, click <em>Generate</em> for
            the ID, pick a category, and drop in your PNG.
          </li>
          <li>
            <strong>Tab 2 (Text &amp; Photo Layout):</strong> Pick a quick preset, drag the editable
            text &amp; photo frame onto the right spots, and pick fonts/colours.
          </li>
          <li>
            <strong>Tab 3 (SEO, Description &amp; Tags):</strong> Add a short description, SEO
            title, and 5–8 search tags.
          </li>
          <li>
            <strong>Click Publish:</strong> Wait ~1–2 minutes and your new card goes live on the
            website automatically!
          </li>
        </ol>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>BEFORE YOU START</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Preparing Your Template Picture</h2>
        <p style={{ margin: "0 0 10px" }}>
          You can upload <strong>PNG, JPG, or WebP</strong> straight from Canva, Photoshop, or
          Figma. The website automatically converts your upload into a fast, lightweight{" "}
          <strong>WebP</strong> file — you never need to convert formats manually.
        </p>

        <div style={warnBox}>
          <strong>The #1 Most Important Rule (Editable Text):</strong>
          <br />
          Before exporting your PNG from Canva/Photoshop, <strong>hide or remove the text</strong>{" "}
          that users should be able to edit (like &ldquo;Happy Birthday&rdquo;, recipient name,
          message, date, or venue). Keep all decorations (flowers, balloons, gold borders, icons,
          backgrounds) in the PNG — then place the live editable text in <strong>Tab 2</strong> so
          visitors can type their own words, change fonts, and change colours!
        </div>

        <h3 style={{ margin: "16px 0 6px", fontSize: 15 }}>Recommended Image Sizes</h3>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={cellStyle}>Layout</th>
              <th style={cellStyle}>Best Size (Pixels)</th>
              <th style={cellStyle}>Best Used For</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={cellStyle}>
                <strong>Portrait</strong>
              </td>
              <td style={cellStyle}>900 × 1200 px (3:4)</td>
              <td style={cellStyle}>Greeting cards, wedding/birthday invites, mobile stories</td>
            </tr>
            <tr>
              <td style={cellStyle}>
                <strong>Square</strong>
              </td>
              <td style={cellStyle}>1080 × 1080 px (1:1)</td>
              <td style={cellStyle}>Instagram / WhatsApp posts, product sale ads</td>
            </tr>
            <tr>
              <td style={cellStyle}>
                <strong>Landscape</strong>
              </td>
              <td style={cellStyle}>1280 × 720 px (16:9)</td>
              <td style={cellStyle}>Website ad banners, Facebook covers, wide cards</td>
            </tr>
          </tbody>
        </table>

        <div style={tipBox}>
          <strong>Photo Frame Cards (Zero Photoshop Masking Needed!):</strong> If your design has a
          space for the user&apos;s photo, just leave that box clean in your PNG. In Tab 2, tick{" "}
          <strong>Enable Photo Window</strong> and drag the green box over that space — the system
          automatically cuts out a clean transparent window when publishing!
        </div>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 1</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Create a New Card Template</h2>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            In the left sidebar, click <strong>All Card Templates</strong> (or open{" "}
            <strong>Templates by Category</strong> and pick the category you are working on).
          </li>
          <li>
            Click the <strong>pencil / create (+) icon</strong> at the top of the list to open a
            blank <strong>Card Template</strong>.
          </li>
        </ol>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 2 · TAB 1</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>
          Fill Out &ldquo;1. Design &amp; Artwork&rdquo;
        </h2>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>Template Title:</strong> Give it a clear, human-friendly name.
            <br />
            <em>Good:</em> <code>Gold Balloons Birthday Card</code> or{" "}
            <code>Summer Flash Sale 50% Off Banner</code>
            <br />
            <em>Avoid:</em> <code>card1</code> or <code>final_png_new</code>
          </li>
          <li>
            <strong>Template ID (URL slug):</strong> Click the <strong>Generate</strong> button next
            to the box. It creates a clean URL like <code>gold-balloons-birthday-card</code>{" "}
            automatically.
          </li>
          <li>
            <strong>Category:</strong> Click the dropdown and pick the right category (e.g.,{" "}
            <em>Birthday Cards</em>, <em>Wedding Invitations</em>, <em>Eid Cards</em>, or{" "}
            <em>Ad Banner Maker</em> for product/business ads).
          </li>
          <li>
            <strong>Template Image (PNG, JPG, or WebP):</strong> Drag and drop your clean background
            image here (or click <em>Upload</em>).
          </li>
          <li>
            <strong>Card Layout Size:</strong> Select <em>Portrait</em>, <em>Square</em>, or{" "}
            <em>Landscape</em> to match your image.
          </li>
          <li>
            <strong>Invitation template:</strong> Turn this <strong>ON</strong> only for event
            invitations (wedding, dholki, mehndi, birthday party, baby shower invites). Leave OFF
            for normal greeting cards and ad banners.
          </li>
          <li>
            <strong>Custom Overlay PNG:</strong> Leave this <strong>empty</strong> — photo windows
            are cut out automatically!
          </li>
        </ul>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 3 · TAB 2</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>
          Place Editable Text &amp; Photo Frame (&ldquo;2. Text &amp; Photo Layout&rdquo;)
        </h2>
        <p style={{ margin: "0 0 8px" }}>
          Click the <strong>2. Text &amp; Photo Layout</strong> tab at the top of the editor. You
          will see your uploaded picture live on the left!
        </p>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>Start fast with a Quick Preset:</strong> Click one of the buttons at the top:
            <ul style={{ marginTop: 4, marginBottom: 6 }}>
              <li>
                <strong>+ Classic Card</strong> — Title, Recipient Name, Message
              </li>
              <li>
                <strong>+ Photo Frame Card</strong> — Title, Photo Window, Name, Message
              </li>
              <li>
                <strong>+ Invitation Card</strong> — Title, Name, Message, Date, Venue, RSVP
              </li>
              <li>
                <strong>+ Minimal Quote</strong> — Title &amp; Message
              </li>
            </ul>
          </li>
          <li>
            <strong>Drag text directly on the picture:</strong> Grab any text box on the preview
            and drag it to the exact spot where it looks best. It gently snaps to the center line
            (50%) so your alignment stays crisp.
          </li>
          <li>
            <strong>Style each text line:</strong> Click any layer button on the right (
            <code>title</code>, <code>name</code>, <code>message</code>, <code>date</code>,{" "}
            <code>venue</code>, <code>rsvp</code>) to edit default text, font (
            <em>Playfair Display</em>, <em>Inter</em>, <em>Great Vibes</em>), size, colour, and
            alignment. Always use dark text on light cards and light/gold text on dark cards.
          </li>
          <li>
            <strong>Optional — Add/Adjust Photo Frame:</strong> Tick{" "}
            <strong>Enable Photo Window</strong>, choose a shape (<em>Rounded Rect</em>,{" "}
            <em>Arch</em>, <em>Circle</em>, <em>Oval</em>, <em>Heart</em>, etc.), drag the green box
            to position it, and drag the blue handle at its bottom-right corner to resize it.
          </li>
        </ol>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 4 · TAB 3</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>
          Add SEO, Description &amp; Tags (&ldquo;3. SEO, Description &amp; Tags&rdquo;)
        </h2>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>SEO Title (50–65 characters):</strong> e.g.{" "}
            <code>Gold Balloons Birthday Card — Free Custom Template</code>
          </li>
          <li>
            <strong>SEO Meta Description (120–155 characters):</strong> e.g.{" "}
            <code>
              Personalise this gold balloons birthday card online for free. Edit the name, message
              &amp; photo, then download in HD with no watermark.
            </code>
          </li>
          <li>
            <strong>Template Description:</strong> 2–3 helpful sentences shown on the card&apos;s
            page describing the design style and who it&apos;s best for.
          </li>
          <li>
            <strong>Search &amp; SEO Tags:</strong> Type a keyword and press <strong>Enter</strong>{" "}
            (5–8 tags like <code>gold balloons</code>, <code>kids birthday</code>,{" "}
            <code>photo card</code>, <code>whatsapp wishes</code>).
          </li>
          <li>
            <strong>Image Alt Text:</strong> Short plain description of the picture.
          </li>
        </ul>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 5 · PUBLISH</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Final Checklist &amp; Publish</h2>
        <ul style={{ margin: "0 0 12px", paddingLeft: 20 }}>
          <li>No editable text is baked into the PNG background image.</li>
          <li>All text lines are readable (good contrast) and don&apos;t overlap artwork or edges.</li>
          <li>Correct Category and Layout Size (Portrait / Square / Landscape) are selected.</li>
          <li>If it&apos;s a photo card, the Photo Window box sits neatly inside the frame.</li>
          <li>SEO Title, Description, and 5–8 Tags are filled in.</li>
        </ul>
        <p style={{ margin: 0 }}>
          Click the green <strong>Publish</strong> button at the bottom-right! Within{" "}
          <strong>1–2 minutes</strong>, your template appears live on{" "}
          <strong>https://quickcards.bytellia.com</strong>.
        </p>
      </div>

      <div style={cardBox}>
        <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>Quick Answers (FAQ)</h2>
        <p style={{ margin: "0 0 8px" }}>
          <strong>Can I save without publishing?</strong> Yes — Sanity auto-saves drafts until you
          click <strong>Publish</strong>.
        </p>
        <p style={{ margin: "0 0 8px" }}>
          <strong>How do I upload a Product Ad or Sale Banner?</strong> Pick{" "}
          <strong>Ad Banner Maker</strong> as the Category in Tab 1. Use <code>title</code> for
          the headline (&ldquo;MEGA SALE&rdquo;), <code>name</code> for the offer (&ldquo;50%
          OFF&rdquo;), <code>message</code> for details, and <code>date</code> for the CTA
          (&ldquo;Order on WhatsApp&rdquo;).
        </p>
        <p style={{ margin: 0 }}>
          <strong>Why isn&apos;t it live the exact second I click Publish?</strong> The website
          automatically converts your PNG to WebP and rebuilds in ~1–2 minutes. Refresh after 2
          minutes!
        </p>
      </div>
    </>
  );
}

function RomanUrduGuide() {
  return (
    <>
      <div style={{ marginBottom: 22 }}>
        <div
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: 999,
            background: "rgba(15, 107, 98, 0.14)",
            color: "#0F6B62",
            fontWeight: 700,
            fontSize: 12,
            marginBottom: 8,
          }}
        >
          QUICKCARDS TEAM GUIDE (ROMAN URDU)
        </div>
        <h1 style={{ margin: "0 0 8px", fontSize: 26, lineHeight: 1.25 }}>
          Card ya Ad Template Upload Karne Ka Aasaan Tareeqa (Step-by-Step)
        </h1>
        <p style={{ margin: 0, opacity: 0.82 }}>
          Kisi technical knowledge ya coding ki bilkul zaroorat nahi! Bas neeche diye gaye 5 aasaan
          steps follow karen aur apna PNG/JPG design <strong>quickcards.bytellia.com</strong> par
          live publish kar den.
        </p>
      </div>

      <div style={cardBox}>
        <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>Poore Process Ka Aasaan Khulasa (5 Steps)</h2>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>Apni PNG image tayyar karen:</strong> Sirf background aur decoration rakhen —{" "}
            <em>editable likhai (text) image ke andar na likhen</em>.
          </li>
          <li>
            <strong>Tab 1 (1. Design &amp; Artwork):</strong> Template ka naam likhen,{" "}
            <strong>Generate</strong> button dabayen, Category choose karen aur apni PNG upload kar
            den.
          </li>
          <li>
            <strong>Tab 2 (2. Text &amp; Photo Layout):</strong> Quick Preset choose karen, mouse se
            text aur photo frame ko drag karke sahi jagah rakhen aur font/colour set karen.
          </li>
          <li>
            <strong>Tab 3 (3. SEO, Description &amp; Tags):</strong> SEO Title, choti si description
            aur 5–8 search tags likhen.
          </li>
          <li>
            <strong>Publish dabayen:</strong> Bas <strong>1–2 minute</strong> wait karen — naya
            template khud-ba-khud website par live ho jayega!
          </li>
        </ol>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>SHURU KARNE SE PEHLE</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Apni Template Image Kaise Tayyar Karen?</h2>
        <p style={{ margin: "0 0 10px" }}>
          Aap <strong>Canva, Photoshop ya Figma</strong> se seedha{" "}
          <strong>PNG, JPG ya WebP</strong> upload kar sakte hain. Aap ko format convert karne ki
          zaroorat nahi — website khud aap ki PNG ko fast <strong>WebP</strong> me convert kar deti
          hai!
        </p>

        <div style={warnBox}>
          <strong>Sab Se Zaroori Rule (Editable Text Ke Liye):</strong>
          <br />
          Canva ya Photoshop se PNG save/export karne se pehle <strong>woh text hata ya hide kar den</strong>{" "}
          jise website par user khud edit karega (jaise &ldquo;Happy Birthday&rdquo;, naam, message,
          date, venue ya sale price).
          <br />
          Phool, balloons, gold border, background aur saari sajawat PNG me rehne den — aur editable
          likhai <strong>Tab 2</strong> me lagayen, taake visitor website par apna naam, message,
          font aur colour aasaani se badal sake!
        </div>

        <h3 style={{ margin: "16px 0 6px", fontSize: 15 }}>Behtareen Image Sizes (Cheat Sheet)</h3>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={cellStyle}>Layout</th>
              <th style={cellStyle}>Size (Pixels)</th>
              <th style={cellStyle}>Kis Kaam Ke Liye</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={cellStyle}>
                <strong>Portrait</strong> (Lamba)
              </td>
              <td style={cellStyle}>900 × 1200 px (3:4)</td>
              <td style={cellStyle}>Birthday cards, shaadi/mehndi invites, WhatsApp status</td>
            </tr>
            <tr>
              <td style={cellStyle}>
                <strong>Square</strong> (Chakor)
              </td>
              <td style={cellStyle}>1080 × 1080 px (1:1)</td>
              <td style={cellStyle}>Instagram/WhatsApp posts, product sale ads</td>
            </tr>
            <tr>
              <td style={cellStyle}>
                <strong>Landscape</strong> (Chora)
              </td>
              <td style={cellStyle}>1280 × 720 px (16:9)</td>
              <td style={cellStyle}>Website ad banners, Facebook covers, wide cards</td>
            </tr>
          </tbody>
        </table>

        <div style={tipBox}>
          <strong>Photo Frame Cards (Photoshop Me Cutting Ki Zaroorat Nahi!):</strong> Agar card me
          user ki tasveer lagni hai, toh PNG me tasveer wali jagah sirf saaf chhor den. Tab 2 me{" "}
          <strong>Enable Photo Window</strong> tick karen aur green box ko frame ke upar set kar den
          — system khud-ba-khud photo window ka transparent cutout bana dega!
        </div>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 1</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Naya Template Kaise Banayen?</h2>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            Left side menu me <strong>All Card Templates</strong> par click karen (ya{" "}
            <strong>Templates by Category</strong> khol kar apni matlooba category choose karen).
          </li>
          <li>
            List ke upar <strong>pencil / create (+) icon</strong> par click karen — aik naya khali{" "}
            <strong>Card Template</strong> form khul jayega.
          </li>
        </ol>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 2 · TAB 1</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>
          &ldquo;1. Design &amp; Artwork&rdquo; Tab Bharna
        </h2>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>Template Title:</strong> Card ka saaf aur achha naam likhen jo website par nazar
            ayega.
            <br />
            <em>Achha naam:</em> <code>Gold Balloons Birthday Card</code> ya{" "}
            <code>Summer Flash Sale 50% Off Banner</code>
            <br />
            <em>Aisa na likhen:</em> <code>card1</code> ya <code>final_png</code>
          </li>
          <li>
            <strong>Template ID (URL slug):</strong> Box ke saath bane <strong>Generate</strong>{" "}
            button par click kar den — yeh khud chote letters me link bana dega (jaise{" "}
            <code>gold-balloons-birthday-card</code>).
          </li>
          <li>
            <strong>Category:</strong> Sahi category select karen — maslan <em>Birthday Cards</em>,{" "}
            <em>Wedding Invitations</em>, <em>Eid Cards</em>, ya agar product/business ka ad hai toh{" "}
            <strong>Ad Banner Maker</strong> select karen.
          </li>
          <li>
            <strong>Template Image (PNG, JPG, or WebP):</strong> Apni tayyar shuda PNG/JPG file
            yahan drag karen ya <em>Upload</em> par click karke select karen.
          </li>
          <li>
            <strong>Card Layout Size:</strong> Apni image ke mutabiq <em>Portrait</em>,{" "}
            <em>Square</em> ya <em>Landscape</em> select karen.
          </li>
          <li>
            <strong>Invitation template:</strong> Sirf dawat-naamay (wedding, dholki, mehndi,
            birthday party invite) ke liye <strong>ON</strong> karen. Aam cards aur ad banners ke
            liye OFF rehne den.
          </li>
          <li>
            <strong>Custom Overlay PNG:</strong> Ise <strong>khali chhor den</strong> — photo
            window khud cut ho jati hai!
          </li>
        </ul>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 3 · TAB 2</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>
          Editable Text Aur Photo Frame Lagana (&ldquo;2. Text &amp; Photo Layout&rdquo;)
        </h2>
        <p style={{ margin: "0 0 8px" }}>
          Upar <strong>2. Text &amp; Photo Layout</strong> tab par click karen. Left side par aap ko
          apni upload ki hui picture live nazar ayegi!
        </p>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>Tezi se shuru karne ke liye Quick Preset dabayen:</strong>
            <ul style={{ marginTop: 4, marginBottom: 6 }}>
              <li>
                <strong>+ Classic Card</strong> — Title, Naam aur Message
              </li>
              <li>
                <strong>+ Photo Frame Card</strong> — Title, Photo Box, Naam aur Message
              </li>
              <li>
                <strong>+ Invitation Card</strong> — Title, Naam, Message, Date, Venue aur RSVP
              </li>
              <li>
                <strong>+ Minimal Quote</strong> — Sirf Title aur Message
              </li>
            </ul>
          </li>
          <li>
            <strong>Mouse se drag karke text set karen:</strong> Picture par nazar aane wale kisi
            bhi text ko pakar kar upar/neeche jahan chaahen rakh den. Beech me laane par woh khud
            halka sa center (50%) par snap ho jata hai.
          </li>
          <li>
            <strong>Har text line ko style karen:</strong> Right side par button (
            <code>title</code>, <code>name</code>, <code>message</code>, <code>date</code>,{" "}
            <code>venue</code>, <code>rsvp</code>) par click karen aur set karen:
            <ul style={{ marginTop: 4, marginBottom: 6 }}>
              <li>
                <strong>Default text:</strong> Sample text likhen jo visitor ko pehle nazar ayega
                (jaise &ldquo;Happy Birthday!&rdquo;, &ldquo;Dear Sarah&rdquo;).
              </li>
              <li>
                <strong>Font:</strong> <em>Playfair Display</em> (shaandaar classic),{" "}
                <em>Inter</em> (saaf modern / ads ke liye), ya <em>Great Vibes</em> (khubsurat
                cursive script).
              </li>
              <li>
                <strong>Font size &amp; Colour:</strong> Slider se size set karen aur colour choose
                karen. <strong>Halke (light) card par gehra (dark) colour</strong> aur{" "}
                <strong>gehre (dark) card par white ya gold colour</strong> rakhen taake text saaf
                parha jaye!
              </li>
            </ul>
          </li>
          <li>
            <strong>Photo Frame Lagana (Agar card me photo ho):</strong>{" "}
            <strong>Enable Photo Window</strong> par tick karen, shape choose karen (
            <em>Rounded Rect</em>, <em>Arch</em>, <em>Circle</em>, <em>Oval</em>, <em>Heart</em>),
            green box ko photo wali jagah drag karen aur us ke neeche-right corner par chote blue
            handle se size chota/bara kar len.
          </li>
        </ol>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 4 · TAB 3</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>
          SEO, Description Aur Tags Likhen (&ldquo;3. SEO, Description &amp; Tags&rdquo;)
        </h2>
        <p style={{ margin: "0 0 8px" }}>
          Yeh maloomat Google search aur website ki search bar me aap ka card upar laane me madad
          karti hain:
        </p>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>SEO Title (50–65 letters):</strong> Google par nazar aane wala title.
            <br />
            <em>Misal:</em> <code>Gold Balloons Birthday Card — Free Custom Template</code>
          </li>
          <li>
            <strong>SEO Meta Description (120–155 letters):</strong> 1–2 line me batayen ke card
            kaisa hai aur free HD download ho sakta hai.
            <br />
            <em>Misal:</em>{" "}
            <code>
              Personalise this gold balloons birthday card online for free. Edit the name, message
              &amp; photo, then download in HD with no watermark.
            </code>
          </li>
          <li>
            <strong>Template Description:</strong> 2–3 aasaan jumlay jo template ke page par visitors
            ko nazar aayen (design style aur kis mauqay ke liye best hai).
          </li>
          <li>
            <strong>Search &amp; SEO Tags:</strong> Aik aik lafz likh kar <strong>Enter</strong>{" "}
            dabayen (5 se 8 tags lagayen).
            <br />
            <em>Card misal:</em> <code>gold balloons</code>, <code>kids birthday</code>,{" "}
            <code>photo birthday card</code>, <code>whatsapp wishes</code>
            <br />
            <em>Ad banner misal:</em> <code>product sale</code>, <code>50% off</code>,{" "}
            <code>instagram ad</code>, <code>flash sale</code>, <code>ecommerce banner</code>
          </li>
          <li>
            <strong>Image Alt Text:</strong> Aik chota jumla jis me tasveer ka bayan ho (maslan{" "}
            <code>White birthday card with gold balloons and confetti</code>).
          </li>
        </ul>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>STEP 5 · PUBLISH</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Aakhri Check Aur Publish!</h2>
        <p style={{ margin: "0 0 8px" }}>
          Publish dabane se pehle bas 10 second me yeh 5 cheezen check kar len:
        </p>
        <ul style={{ margin: "0 0 12px", paddingLeft: 20 }}>
          <li>Editable text PNG image ke andar likha hua na ho (sirf Tab 2 me ho).</li>
          <li>Saari likhai saaf parhi ja rahi ho aur kinaroon ya phoolon ke upar na charh rahi ho.</li>
          <li>Sahi Category aur sahi Layout Size (Portrait / Square / Landscape) select ho.</li>
          <li>Agar photo card hai toh Photo Window box frame ke bilkul andar set ho.</li>
          <li>SEO Title, Description aur 5–8 Tags bhare hue hon.</li>
        </ul>
        <p style={{ margin: 0 }}>
          Ab neeche right corner par green <strong>Publish</strong> button daba den!{" "}
          <strong>1–2 minute</strong> me website khud update ho jayegi aur aap ka naya template{" "}
          <strong>https://quickcards.bytellia.com</strong> par live nazar aa jayega!
        </p>
      </div>

      <div style={cardBox}>
        <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>
          Product Ads / Sale Banners Upload Karne Ka Khaas Tareeqa
        </h2>
        <p style={{ margin: "0 0 8px" }}>
          Bilkul wohi 5 steps hain, bas Tab 1 me Category <strong>Ad Banner Maker</strong> select
          karen aur Tab 2 me text is tarah rakhen:
        </p>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <code>title</code> → Bari headline (maslan: <em>MEGA SUMMER SALE</em>)
          </li>
          <li>
            <code>name</code> → Discount ya product ka naam (maslan: <em>UP TO 50% OFF</em>)
          </li>
          <li>
            <code>message</code> → Offer ki tafseel (maslan: <em>Sirf is weekend ke liye</em>)
          </li>
          <li>
            <code>date</code> → Contact ya button text (maslan: <em>Order on WhatsApp 0300-0000000</em>)
          </li>
        </ul>
      </div>

      <div style={cardBox}>
        <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>Aam Sawalaat Aur Un Ke Jawab (FAQ)</h2>
        <p style={{ margin: "0 0 8px" }}>
          <strong>Kya main aadha kaam save karke baad me publish kar sakta hoon?</strong>
          <br />
          Ji haan! Sanity aap ka kaam khud <em>Draft</em> me save karta rehta hai. Jab tak aap{" "}
          <strong>Publish</strong> nahi dabayenge, card website par show nahi hoga.
        </p>
        <p style={{ margin: "0 0 8px" }}>
          <strong>Publish daba diya, lekin website par foran kyun nazar nahi aya?</strong>
          <br />
          Publish dabane ke baad system aap ki PNG ko WebP me convert karke website rebuild karta
          hai, jis me <strong>1–2 minute</strong> lagte hain. 2 minute baad website refresh karen!
        </p>
        <p style={{ margin: "0 0 8px" }}>
          <strong>Agar ghalti se PNG ke andar text reh gaya ho toh kya karen?</strong>
          <br />
          Canva/Photoshop me text hide karke dobara blank PNG save karen, Tab 1 me image ke upar
          three dots (⋮) par click karke <strong>Replace</strong> karen aur dobara{" "}
          <strong>Publish</strong> daba den.
        </p>
        <p style={{ margin: 0 }}>
          <strong>Publish button par laal (!) nishan kyun aa raha hai?</strong>
          <br />
          Iska matlab koi zaroori box khali reh gaya hai (aksar Title, Slug, Category, Image ya kam
          az kam 1 text line). Laal highlight wala box bhar den toh Publish active ho jayega.
        </p>
      </div>
    </>
  );
}

function AiAgentGuide() {
  return (
    <>
      <div style={{ marginBottom: 22 }}>
        <div
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: 999,
            background: "rgba(37, 99, 235, 0.14)",
            color: "#2563eb",
            fontWeight: 700,
            fontSize: 12,
            marginBottom: 8,
          }}
        >
          AI AGENT / BROWSER-BOT PLAYBOOK
        </div>
        <h1 style={{ margin: "0 0 8px", fontSize: 26, lineHeight: 1.25 }}>
          Deterministic Template Upload Spec for AI Agents
        </h1>
        <p style={{ margin: 0, opacity: 0.82 }}>
          Structured instructions, exact schema rules, and a copy-pasteable prompt for browser AI
          agents (Computer Use / Playwright / Operator) or CLI agents uploading templates to{" "}
          <strong>https://quickcards.sanity.studio/</strong>.
        </p>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>1. HARD RULES &amp; SCHEMA CONTRACT</span>
        <ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>
          <li>
            <strong>Blank-text PNG only:</strong> Uploaded <code>background</code> must NOT have
            editable text baked into pixels. Leave <code>overlay</code> empty—build pipeline
            auto-converts PNG/JPG → <code>.webp</code> (max 1440px) and auto-cuts{" "}
            <code>-overlay.webp</code> from <code>photoWindow</code>.
          </li>
          <li>
            <strong>Slug:</strong> <code>^[a-z0-9-]+$</code>, unique (reusing an existing slug
            overwrites that live template).
          </li>
          <li>
            <strong>Layout:</strong> <code>portrait</code> (900×1200) | <code>square</code>{" "}
            (1080×1080) | <code>landscape</code> (1280×720).
          </li>
          <li>
            <strong>texts[] (min 1):</strong> <code>key</code> ∈{" "}
            <code>title | name | message | date | venue | rsvp</code>; <code>x,y</code> ∈{" "}
            <code>8..92</code>; <code>font</code> ∈{" "}
            <code>Playfair Display | Inter | Great Vibes</code>; <code>color</code> hex{" "}
            <code>^#[0-9a-fA-F]&#123;3,8&#125;$</code> (dark hex on light cards, light/gold hex on
            dark cards); <code>align</code> ∈ <code>left | center | right</code>.
          </li>
          <li>
            <strong>photoWindow (optional):</strong> <code>x + width &lt;= 100</code>,{" "}
            <code>y + height &lt;= 100</code>, <code>shape</code> ∈{" "}
            <code>rounded-rect | arch | oval | circle | heart | diamond | star</code>.
          </li>
          <li>
            <strong>SEO fields:</strong> <code>seoTitle</code> (50–65 chars),{" "}
            <code>seoDescription</code> (120–155 chars), <code>description</code> (2–3 sentences),{" "}
            <code>tags</code> (5–8 keywords, press Enter per tag), <code>alt</code>.
          </li>
        </ul>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>2. BROWSER AUTOMATION PLAYBOOK</span>
        <div style={tipBox}>
          <strong>Reliability tip for browser bots:</strong> Instead of dragging on the canvas,
          click a <strong>Quick Preset</strong> in Tab 2 first, then click{" "}
          <strong>&ldquo;Show raw coordinate fields ▼&rdquo;</strong> (and expand{" "}
          <strong>&ldquo;Photo window coordinates&rdquo;</strong>) to type exact deterministic
          numbers—then visually inspect the live preview for contrast &amp; overlap!
        </div>
        <ol style={{ margin: "12px 0 0", paddingLeft: 20 }}>
          <li>
            Open <code>https://quickcards.sanity.studio/</code>. If login is required, pause and ask
            the human operator to sign in.
          </li>
          <li>
            Click <strong>All Card Templates</strong> → click the create (<strong>+</strong>) icon.
          </li>
          <li>
            <strong>Tab 1 (1. Design &amp; Artwork):</strong> Fill <code>Template Title</code> →
            click <strong>Generate</strong> for slug → select <code>Category</code> (use{" "}
            <code>Ad Banner Maker</code> for product/business ads) → upload PNG into{" "}
            <code>Template Image</code> → pick <code>Card Layout Size</code> → set{" "}
            <code>Invitation template</code> ON only for invitations.
          </li>
          <li>
            <strong>Tab 2 (2. Text &amp; Photo Layout):</strong> Click a preset (
            <code>+ Classic Card</code>, <code>+ Photo Frame Card</code>,{" "}
            <code>+ Invitation Card</code>, or <code>+ Minimal Quote</code>) → edit text, font,
            size, colour, and exact coordinates via inspector + raw coordinate fields → verify clean
            visual layout on the preview canvas.
          </li>
          <li>
            <strong>Tab 3 (3. SEO, Description &amp; Tags):</strong> Fill <code>SEO Title</code>,{" "}
            <code>SEO Meta Description</code>, <code>Template Description</code>, 5–8{" "}
            <code>Search &amp; SEO Tags</code> (Enter after each), and <code>Image Alt Text</code>.
          </li>
          <li>
            Fix any red validation indicators, click <strong>Publish</strong>, wait for{" "}
            <code>Published</code> state, and verify live at{" "}
            <code>https://quickcards.bytellia.com/&lt;category&gt;/&lt;slug&gt;/</code> after ~2
            minutes.
          </li>
        </ol>
      </div>

      <div style={cardBox}>
        <span style={stepBadge}>3. COPY-PASTE PROMPT FOR BROWSER AGENTS</span>
        <pre
          style={{
            margin: "8px 0 0",
            padding: 12,
            borderRadius: 8,
            background: "rgba(128,128,128,0.12)",
            fontSize: 12.5,
            lineHeight: 1.5,
            whiteSpace: "pre-wrap",
            overflowX: "auto",
          }}
        >
          {`Upload a new card template to https://quickcards.sanity.studio/:
- Image file: [LOCAL_BLANK_PNG_PATH]
- Title: [TEMPLATE_TITLE]
- Category: [e.g. Birthday Cards / Wedding Invitations / Ad Banner Maker]
- Layout: [portrait | square | landscape]
- Is Invitation: [true | false]
- Has Photo Window: [true | false] (shape: [rounded-rect | arch | circle | oval])

Steps:
1. If login is shown, stop and ask me to log in.
2. Create new Card Template in "All Card Templates".
3. Tab 1: enter Title, click Generate for slug, pick Category, upload PNG, set Layout & Invitation toggle. Leave Custom Overlay PNG empty.
4. Tab 2: click a Quick Preset, then use the inspector + "Show raw coordinate fields" (and "Photo window coordinates" if photo card) to place text & photo frame cleanly with high text contrast and zero overlap.
5. Tab 3: add SEO Title (50–65 chars), SEO Meta Description (120–155 chars), Template Description (2–3 sentences), 5–8 Search Tags (Enter per tag), and Image Alt Text.
6. Ensure zero validation errors, click Publish, and return the live URL: https://quickcards.bytellia.com/<category>/<slug>/.`}
        </pre>
      </div>
    </>
  );
}

export function UploadGuidePane() {
  const [lang, setLang] = useState<"en" | "ur" | "ai">("en");

  return (
    <div
      style={{
        maxWidth: 860,
        margin: "0 auto",
        padding: "24px 24px 64px",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
        fontSize: 14.5,
      }}
    >
      {/* Language Switcher */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
          padding: "10px 14px",
          marginBottom: 20,
          borderRadius: 10,
          border: "1px solid rgba(128, 128, 128, 0.28)",
          background: "rgba(15, 107, 98, 0.06)",
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600 }}>
          Select Guide Language / Zubaan Chunen:
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setLang("en")}
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              border: lang === "en" ? "1px solid #0F6B62" : "1px solid rgba(128,128,128,0.4)",
              background: lang === "en" ? "#0F6B62" : "transparent",
              color: lang === "en" ? "#FFFFFF" : "inherit",
            }}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang("ur")}
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              border: lang === "ur" ? "1px solid #0F6B62" : "1px solid rgba(128,128,128,0.4)",
              background: lang === "ur" ? "#0F6B62" : "transparent",
              color: lang === "ur" ? "#FFFFFF" : "inherit",
            }}
          >
            Roman Urdu (Aasaan Urdu)
          </button>
          <button
            type="button"
            onClick={() => setLang("ai")}
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              border: lang === "ai" ? "1px solid #2563eb" : "1px solid rgba(128,128,128,0.4)",
              background: lang === "ai" ? "#2563eb" : "transparent",
              color: lang === "ai" ? "#FFFFFF" : "inherit",
            }}
          >
            🤖 AI Agent / Bot
          </button>
        </div>
      </div>

      {lang === "en" ? <EnglishGuide /> : lang === "ur" ? <RomanUrduGuide /> : <AiAgentGuide />}
    </div>
  );
}
