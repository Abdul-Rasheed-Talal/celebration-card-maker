import React from "react";

const cardBox: React.CSSProperties = {
  padding: "18px 20px",
  borderRadius: 10,
  border: "1px solid rgba(128, 128, 128, 0.28)",
  marginBottom: 16,
  lineHeight: 1.6,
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

export function UploadGuidePane() {
  return (
    <div
      style={{
        maxWidth: 860,
        margin: "0 auto",
        padding: "28px 24px 64px",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
        fontSize: 14.5,
      }}
    >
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

      {/* Quick overview */}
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

      {/* Before you start */}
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
          backgrounds) in the PNG — then place the live editable text in{" "}
          <strong>Tab 2</strong> so visitors can type their own words, change fonts, and change
          colours!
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

      {/* Step 1 */}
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

      {/* Step 2 */}
      <div style={cardBox}>
        <span style={stepBadge}>STEP 2 · TAB 1</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Fill Out &ldquo;1. Design &amp; Artwork&rdquo;</h2>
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

      {/* Step 3 */}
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
            <code>venue</code>, <code>rsvp</code>) to edit:
            <ul style={{ marginTop: 4, marginBottom: 6 }}>
              <li>
                <strong>Default text:</strong> Type realistic sample text visitors will see first
                (for ad banners: put headline in <code>title</code>, discount/offer in{" "}
                <code>name</code>, details in <code>message</code>, and &ldquo;Shop Now&rdquo; in{" "}
                <code>date</code>).
              </li>
              <li>
                <strong>Font:</strong> Pick <em>Playfair Display</em> (classic/elegant),{" "}
                <em>Inter</em> (clean/modern/ads), or <em>Great Vibes</em> (romantic script).
              </li>
              <li>
                <strong>Font size &amp; Colour:</strong> Use the slider and colour picker/swatches.
                Always use <strong>dark text on light cards</strong> and{" "}
                <strong>white or gold text on dark cards</strong> so it&apos;s easy to read.
              </li>
            </ul>
          </li>
          <li>
            <strong>Optional — Add/Adjust Photo Frame:</strong> Tick{" "}
            <strong>Enable Photo Window</strong>, choose a shape (<em>Rounded Rect</em>,{" "}
            <em>Arch</em>, <em>Circle</em>, <em>Oval</em>, <em>Heart</em>, etc.), drag the green box
            to position it, and drag the blue handle at its bottom-right corner to resize it.
          </li>
        </ol>
      </div>

      {/* Step 4 */}
      <div style={cardBox}>
        <span style={stepBadge}>STEP 4 · TAB 3</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>
          Add SEO, Description &amp; Tags (&ldquo;3. SEO, Description &amp; Tags&rdquo;)
        </h2>
        <p style={{ margin: "0 0 8px" }}>
          Good titles, descriptions, and tags help your template rank on Google and show up in site
          search.
        </p>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>SEO Title (50–65 characters):</strong> What shows up in Google results.
            <br />
            <em>Example:</em> <code>Gold Balloons Birthday Card — Free Custom Template</code>
          </li>
          <li>
            <strong>SEO Meta Description (120–155 characters):</strong> Short Google summary.
            <br />
            <em>Example:</em>{" "}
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
            (add 5–8 tags).
            <br />
            <em>Card example:</em> <code>gold balloons</code>, <code>kids birthday</code>,{" "}
            <code>photo birthday card</code>, <code>whatsapp wishes</code>
            <br />
            <em>Ad banner example:</em> <code>product sale</code>, <code>50% off</code>,{" "}
            <code>instagram ad</code>, <code>flash sale</code>, <code>ecommerce banner</code>
          </li>
          <li>
            <strong>Image Alt Text:</strong> One simple sentence describing the image visually
            (e.g., <code>Cream birthday greeting card with gold balloons and confetti border</code>
            ).
          </li>
        </ul>
      </div>

      {/* Step 5 */}
      <div style={cardBox}>
        <span style={stepBadge}>STEP 5 · PUBLISH</span>
        <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>Final Checklist &amp; Publish</h2>
        <p style={{ margin: "0 0 8px" }}>Before clicking Publish, do a quick 10-second check:</p>
        <ul style={{ margin: "0 0 12px", paddingLeft: 20 }}>
          <li>No editable text is baked into the PNG background image.</li>
          <li>All text lines are readable (good contrast) and don&apos;t overlap artwork or edges.</li>
          <li>Correct Category and Layout Size (Portrait / Square / Landscape) are selected.</li>
          <li>If it&apos;s a photo card, the Photo Window box sits neatly inside the frame.</li>
          <li>SEO Title, Description, and 5–8 Tags are filled in.</li>
        </ul>
        <p style={{ margin: 0 }}>
          Click the green <strong>Publish</strong> button at the bottom-right! Your template saves
          and automatically triggers a website update — within <strong>1–2 minutes</strong>, it will
          appear live on <strong>https://quickcards.bytellia.com</strong>.
        </p>
      </div>

      {/* FAQ */}
      <div style={cardBox}>
        <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>Quick Answers to Common Questions</h2>
        <p style={{ margin: "0 0 8px" }}>
          <strong>Can I save my work without publishing it yet?</strong>
          <br />
          Yes! Sanity automatically saves everything as a <em>Draft</em>. It will not show on the
          live website until you click <strong>Publish</strong>.
        </p>
        <p style={{ margin: "0 0 8px" }}>
          <strong>How do I upload a Product Ad or Sale Banner?</strong>
          <br />
          Exact same 5 steps! Just choose <strong>Ad Banner Maker</strong> as the Category in Tab 1.
          Use <code>title</code> for the big headline (e.g., &ldquo;MEGA SALE&rdquo;),{" "}
          <code>name</code> for the offer (&ldquo;UP TO 50% OFF&rdquo;), <code>message</code> for
          product details, and <code>date</code> for the button/CTA (&ldquo;Order on WhatsApp&rdquo;).
        </p>
        <p style={{ margin: "0 0 8px" }}>
          <strong>I clicked Publish — why isn&apos;t it on the website immediately?</strong>
          <br />
          Publishing starts an automatic build that converts your PNG to WebP and updates the site.
          Give it about <strong>1–2 minutes</strong>, then refresh the page.
        </p>
        <p style={{ margin: 0 }}>
          <strong>How do I fix a typo or move text on an already-published card?</strong>
          <br />
          Find the card under <strong>Templates by Category</strong>, make your change, and click{" "}
          <strong>Publish</strong> again. The live site updates automatically.
        </p>
      </div>
    </div>
  );
}
