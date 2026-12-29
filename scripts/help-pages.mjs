/**
 * Local help pages for high-intent searches in Mahoning and Trumbull Counties.
 * Listings come only from data/resources.json. Phones are shown only when that file has them.
 */

export async function writeHelpPages({ writePage, shell, data, checked, esc, card, absUrl }) {
  const byId = new Map(data.resources.map((item) => [item.id, item]));

  function listings(ids) {
    return ids.map((id) => {
      const item = byId.get(id);
      if (!item) throw new Error(`Help page listing is missing: ${id}`);
      return item;
    });
  }

  function faqLd(faqs) {
    return {
      "@type": "FAQPage",
      mainEntity: faqs.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    };
  }

  function crumbs(path, label, parent) {
    const items = [
      { name: "Home", path: "/" },
      { name: "Local Help", path: "/help/" },
    ];
    if (parent) items.push(parent);
    items.push({ name: label, path });
    return {
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absUrl(item.path),
      })),
    };
  }

  function crumbHtml(label, parent) {
    const parentLink = parent
      ? ` · <a href="${esc(parent.path)}">${esc(parent.name)}</a>`
      : "";
    return `<p class="crumb"><a href="/">Home</a> · <a href="/help/">Local Help</a>${parentLink} · <span>${esc(label)}</span></p>`;
  }

  function faqHtml(faqs) {
    return faqs
      .map(
        ([question, answer], index) => `<section class="faq-item" aria-labelledby="help-faq-${index}">
        <h3 id="help-faq-${index}">${esc(question)}</h3>
        <p>${esc(answer)}</p>
      </section>`
      )
      .join("\n");
  }

  function relatedHtml(links) {
    return `<ul class="related-links">${links
      .map(([href, label]) => `<li><a href="${esc(href)}">${esc(label)}</a></li>`)
      .join("")}</ul>`;
  }

  async function writeHelpPage(page) {
    const items = listings(page.ids);
    const parent = page.parent || null;
    const main = `    <section class="page-hero wrap" aria-labelledby="page-title">
      ${crumbHtml(page.crumb, parent)}
      <p class="eyebrow">${esc(page.eyebrow)}</p>
      <h1 id="page-title">${esc(page.h1)}</h1>
      <p class="lede">${esc(page.intro)}</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>
    </section>
    <div class="wrap help-page">
      <section class="section" aria-labelledby="steps-title">
        <h2 id="steps-title">${esc(page.stepsTitle)}</h2>
        <ol class="step-list">
          ${page.steps.map((step) => `<li>${esc(step)}</li>`).join("\n          ")}
        </ol>
      </section>
      <section class="section" aria-labelledby="places-title">
        <h2 id="places-title">Places to Start</h2>
        <p>These listings come from the Resource Hub. This site does not run these programs. Please confirm hours, who can be served, and phone numbers before you go or call.</p>
        <ul class="resource-list">${items.map(card).join("")}</ul>
      </section>
      <section class="section" aria-labelledby="faq-title">
        <h2 id="faq-title">Questions</h2>
        ${faqHtml(page.faqs)}
      </section>
      <section class="section" aria-labelledby="related-title">
        <h2 id="related-title">Related Pages</h2>
        ${relatedHtml(page.related)}
      </section>
      <section class="section">
        <p>${esc(data.disclaimer)}</p>
        <p>A Mother's Promise is a community project in its early stages. This site does not accept donations.</p>
      </section>
    </div>`;

    await writePage(
      `help/${page.slug}/index.html`,
      shell({
        title: page.title,
        description: page.description,
        path: `/help/${page.slug}/`,
        current: "help",
        jsonLd: [crumbs(`/help/${page.slug}/`, page.crumb, parent), faqLd(page.faqs)],
        main,
      }),
      `/help/${page.slug}/`
    );
  }

  const safetySteps = [
    "If someone is in danger, call 911.",
    "If you are not sure where to start, call 211. Help Network of Northeast Ohio is the local 211 center for Mahoning and Trumbull Counties.",
  ];

  const pages = [
    {
      slug: "emergency-shelter",
      crumb: "Emergency Shelter",
      eyebrow: "Mahoning and Trumbull Counties, Ohio",
      h1: "Emergency Shelter in Mahoning and Trumbull Counties",
      title: "Emergency Shelter in Mahoning and Trumbull Counties, OH | A Mother's Promise",
      description:
        "Where to start if you need a place to stay tonight in Mahoning or Trumbull County, Ohio, with links to Youngstown and Warren shelter pages.",
      intro:
        "Youngstown is in Mahoning County. Warren is in Trumbull County. This page points to the shelter listings already checked for this site. It is a directory, not a promise that a bed is open tonight.",
      stepsTitle: "What to Do Tonight",
      steps: [
        ...safetySteps,
        "If you are in or near Youngstown, open the Youngstown shelter page and call the shelter that fits your situation.",
        "If you are in or near Warren, Girard, or elsewhere in Trumbull County, open the Warren shelter page. Christy House asks people to call to connect with the shelter.",
        "Read each listing before you travel. Who can stay, and whether a bed is open, can change.",
      ],
      ids: ["mahoning-coc", "trumbull-coordinated-entry", "sojourner-house"],
      faqs: [
        [
          "Where should I look first for a shelter tonight?",
          "Start with the Youngstown page if you are in Mahoning County, or the Warren page if you are in Trumbull County. If you are not sure, call 211.",
        ],
        [
          "Does this page promise a bed?",
          "No. These are directory listings. Call the shelter or coordinated entry contact and ask what is open.",
        ],
        [
          "What if I am fleeing violence?",
          "Sojourner House lists 330-747-4040 as a 24-hour crisis line. The National Domestic Violence Hotline is also listed in the Resource Hub.",
        ],
      ],
      related: [
        ["/help/emergency-shelter-youngstown/", "Emergency Shelter in Youngstown"],
        ["/help/emergency-shelter-warren-oh/", "Emergency Shelter in Warren, Ohio"],
        ["/resources/emergency-shelter/", "Emergency Shelter in the Resource Hub"],
        ["/help/help-after-a-fire-or-crisis/", "Help After a Fire or Crisis"],
      ],
    },
    {
      slug: "emergency-shelter-youngstown",
      crumb: "Youngstown Shelter",
      parent: { name: "Emergency Shelter", path: "/help/emergency-shelter/" },
      eyebrow: "Youngstown and Mahoning County, Ohio",
      h1: "Emergency Shelter in Youngstown",
      title: "Emergency Shelter in Youngstown, OH | A Mother's Promise",
      description:
        "Emergency shelter and homeless help in Youngstown and Mahoning County, Ohio, with checked listings for local shelters, coordinated entry, and 211.",
      intro:
        "This page is for people looking for a homeless shelter or a place to stay in Youngstown. Youngstown is in Mahoning County. The listings below are the shelter resources this site has already checked. Call before you go.",
      stepsTitle: "What to Do Tonight",
      steps: [
        ...safetySteps,
        "The Mahoning County Homeless Continuum of Care page says people who are homeless should contact Help Network of Northeast Ohio at (330) 747-2696.",
        "If you need emergency overnight shelter, read the Rescue Mission of the Mahoning Valley listing and call the line that matches who needs shelter.",
        "If you are fleeing violence, Sojourner House lists 330-747-4040 as the 24-hour crisis line.",
        "COMPASS lists a seasonal warming center in Youngstown. Check that listing for the dates and hours it currently shows, and call before you go.",
      ],
      ids: [
        "mahoning-coc",
        "rescue-mission",
        "voice-of-hope",
        "compass-warming",
        "sojourner-house",
        "ywca-housing",
      ],
      faqs: [
        [
          "Is there a homeless shelter in Youngstown?",
          "This directory lists the Rescue Mission of the Mahoning Valley emergency shelter, Voice of Hope Shelter, a seasonal COMPASS warming center, and Sojourner House. Call the listing and ask what is open tonight.",
        ],
        [
          "Who do I call if I am homeless in Mahoning County?",
          "The county Continuum of Care page says people who are homeless should contact Help Network of Northeast Ohio at (330) 747-2696. You can also dial 211.",
        ],
        [
          "Does this page list every shelter in Mahoning County?",
          "No. It lists the shelter resources this site has checked. If you need a different kind of help, call 211.",
        ],
      ],
      related: [
        ["/help/emergency-shelter-warren-oh/", "Emergency Shelter in Warren, Ohio"],
        ["/help/emergency-shelter/", "Emergency Shelter in Both Counties"],
        ["/resources/mahoning-county/", "Mahoning County Help"],
        ["/help/food-pantries-youngstown/", "Food Help in Youngstown"],
      ],
    },
    {
      slug: "emergency-shelter-warren-oh",
      crumb: "Warren Shelter",
      parent: { name: "Emergency Shelter", path: "/help/emergency-shelter/" },
      eyebrow: "Warren and Trumbull County, Ohio",
      h1: "Emergency Shelter in Warren, Ohio",
      title: "Emergency Shelter in Warren, OH | A Mother's Promise",
      description:
        "Emergency shelter and homeless help in Warren and Trumbull County, Ohio, including Christy House, coordinated entry, and Emmanuel Community Care Center in Girard.",
      intro:
        "This page is for people looking for a homeless shelter or emergency housing help in Warren. Warren is in Trumbull County. Girard and other Trumbull communities use this page because the checked shelter listings for that county are here. Call before you go.",
      stepsTitle: "What to Do Tonight",
      steps: [
        ...safetySteps,
        "Christy House Emergency Shelter in Warren asks people to call to connect with the shelter.",
        "The Trumbull County coordinated entry page lists Christy House, Catholic Charities Regional Agency, and Emmanuel Community Care Center as access points for people who are homeless or at risk of losing housing.",
        "If you are in Girard, Emmanuel Community Care Center is the Trumbull listing on this site for people who are homeless or at risk of homelessness.",
        "Read each listing and call. This page does not say that a bed is open.",
      ],
      ids: [
        "christy-house",
        "trumbull-coordinated-entry",
        "emmanuel-care",
        "ywca-housing",
        "catholic-charities",
      ],
      faqs: [
        [
          "Is there an emergency shelter in Warren, Ohio?",
          "This directory lists Christy House Emergency Shelter in Warren. The listing says the stay is up to 30 days and asks people to call to connect with the shelter.",
        ],
        [
          "Where do people in Trumbull County start if they are homeless?",
          "The coordinated entry page lists Christy House, Catholic Charities Regional Agency, and Emmanuel Community Care Center. You can also call 211.",
        ],
        [
          "Is there a separate shelter page for Girard?",
          "No. The checked Girard listing is Emmanuel Community Care Center, and it is on this Warren and Trumbull County page.",
        ],
      ],
      related: [
        ["/help/emergency-shelter-youngstown/", "Emergency Shelter in Youngstown"],
        ["/help/emergency-shelter/", "Emergency Shelter in Both Counties"],
        ["/resources/trumbull-county/", "Trumbull County Help"],
        ["/help/food-pantries-warren-oh/", "Food Help in Warren, Ohio"],
      ],
    },
    {
      slug: "food-help",
      crumb: "Food Help",
      eyebrow: "Mahoning and Trumbull Counties, Ohio",
      h1: "Food Help in Mahoning and Trumbull Counties",
      title: "Food Help in Mahoning and Trumbull Counties, OH | A Mother's Promise",
      description:
        "Food pantry, food bank, SNAP, and meal help for Mahoning and Trumbull Counties, Ohio, with links to Youngstown and Warren food pages.",
      intro:
        "This site does not list every pantry or meal site. It lists the food bank, SNAP, and meal programs already checked for Mahoning and Trumbull Counties. Use the Youngstown page or the Warren page for the county you are in.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "If you need a pantry, start with Second Harvest Food Bank of the Mahoning Valley. Its find-food page is for pantry referrals.",
        "If you want to apply for SNAP food benefits, use the Ohio SNAP listing and Ohio Benefits.",
        "If you are looking for meals in Youngstown, Boardman, Austintown, Struthers, or Canfield, use the Youngstown food page. Those cities are covered there because this site does not have separate checked pantry lists for each city.",
        "If you are looking for meals in Warren, Niles, or Girard, use the Warren food page.",
      ],
      ids: ["second-harvest", "second-harvest-find-help", "snap"],
      faqs: [
        [
          "Does this site list every food pantry?",
          "No. It lists Second Harvest Food Bank, SNAP, and meal programs this site has checked. Second Harvest is the place to ask for a pantry referral.",
        ],
        [
          "Where should someone in Boardman or Austintown look?",
          "Use the Youngstown and Mahoning County food page. This site does not have a separate checked pantry list for those cities.",
        ],
        [
          "Can I get food help tonight?",
          "Call Second Harvest or 211 and ask what is open. This page does not list pantry hours.",
        ],
      ],
      related: [
        ["/help/food-pantries-youngstown/", "Food Help in Youngstown"],
        ["/help/food-pantries-warren-oh/", "Food Pantries and Food Help in Warren, Ohio"],
        ["/resources/food-help/", "Food Assistance in the Resource Hub"],
        ["/help/senior-help/", "Senior Help"],
      ],
    },
    {
      slug: "food-pantries-youngstown",
      crumb: "Youngstown Food Help",
      parent: { name: "Food Help", path: "/help/food-help/" },
      eyebrow: "Youngstown and Mahoning County, Ohio",
      h1: "Food Pantries and Food Help in Youngstown",
      title: "Food Pantries and Food Help in Youngstown, OH | A Mother's Promise",
      description:
        "Food help for Youngstown and Mahoning County, Ohio, including Second Harvest Food Bank pantry referrals, SNAP, and senior meal programs.",
      intro:
        "People search for a food pantry in Youngstown, Boardman, Austintown, Struthers, and Canfield. This site does not have a separate checked pantry list for each of those cities. This page lists the Mahoning County food help already in the Resource Hub, including the food bank that gives pantry referrals.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "Call or open Second Harvest Food Bank of the Mahoning Valley and ask how to find food help near you.",
        "The Second Harvest find-food page is the listing for pantry referrals.",
        "If you want SNAP, use the Ohio SNAP listing. The phone on that listing is the number this site checked.",
        "For home-delivered meals in Mahoning County, see the senior meal listings on this page. Ask the office whether the program fits your situation.",
      ],
      ids: [
        "second-harvest",
        "second-harvest-find-help",
        "snap",
        "mahoning-dd-aging-meals",
        "direction-home-meals",
        "svdp-mahoning-help",
      ],
      faqs: [
        [
          "Where can I find a food pantry in Youngstown?",
          "Start with Second Harvest Food Bank of the Mahoning Valley. This site lists the food bank and its find-food page, not a full pantry schedule.",
        ],
        [
          "Is there a food pantry page for Boardman, Austintown, Struthers, or Canfield?",
          "No. Those searches are covered on this page because the checked listings are county and food-bank listings, not city pantry lists.",
        ],
        [
          "Who can I call for meals for an older adult in Mahoning County?",
          "This page lists Mahoning County senior meals and Meals on Wheels, and Direction Home senior meal programs. Call the number on the listing and ask.",
        ],
      ],
      related: [
        ["/help/food-pantries-warren-oh/", "Food Help in Warren, Ohio"],
        ["/help/food-help/", "Food Help in Both Counties"],
        ["/resources/mahoning-county/", "Mahoning County Help"],
        ["/help/senior-help-youngstown/", "Senior Help in Youngstown"],
      ],
    },
    {
      slug: "food-pantries-warren-oh",
      crumb: "Warren Food Help",
      parent: { name: "Food Help", path: "/help/food-help/" },
      eyebrow: "Warren and Trumbull County, Ohio",
      h1: "Food Pantries and Food Help in Warren, Ohio",
      title: "Food Pantries and Food Help in Warren, OH | A Mother's Promise",
      description:
        "Food help for Warren and Trumbull County, Ohio, including Second Harvest Food Bank pantry referrals, SNAP, Trumbull Mobile Meals, and local hardship help.",
      intro:
        "People search for a food pantry in Warren, Niles, and Girard. This site does not have a separate checked pantry list for each of those cities. This page lists the Trumbull County food help already in the Resource Hub, including the food bank that gives pantry referrals.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "Call or open Second Harvest Food Bank of the Mahoning Valley and ask how to find food help near you.",
        "The Second Harvest find-food page is the listing for pantry referrals.",
        "If you need SNAP, use the Ohio SNAP listing.",
        "For meal delivery in Trumbull County, see Trumbull Mobile Meals and ask whether the program can help.",
      ],
      ids: [
        "second-harvest",
        "second-harvest-find-help",
        "snap",
        "trumbull-mobile-meals",
        "direction-home-meals",
        "svdp-trumbull-help",
        "emmanuel-care",
      ],
      faqs: [
        [
          "Where can I find a food pantry in Warren, Ohio?",
          "Start with Second Harvest Food Bank of the Mahoning Valley. This site lists the food bank and its find-food page, not a full pantry schedule or pantry hours.",
        ],
        [
          "Is there a separate food page for Niles or Girard?",
          "No. Those searches are covered on this Warren and Trumbull County page. Emmanuel Community Care Center in Girard is listed here because its page says it provides food.",
        ],
        [
          "Who delivers meals in Trumbull County?",
          "This directory lists Trumbull Mobile Meals and Direction Home senior meal programs. Call the listing and ask whether the program fits.",
        ],
      ],
      related: [
        ["/help/food-pantries-youngstown/", "Food Help in Youngstown"],
        ["/help/food-help/", "Food Help in Both Counties"],
        ["/resources/trumbull-county/", "Trumbull County Help"],
        ["/help/senior-help-warren-oh/", "Senior Help in Warren, Ohio"],
      ],
    },
    {
      slug: "addiction-help",
      crumb: "Addiction Help",
      eyebrow: "Mahoning and Trumbull Counties, Ohio",
      h1: "Addiction and Recovery Help in Mahoning and Trumbull Counties",
      title: "Addiction Help in Mahoning and Trumbull Counties, OH | A Mother's Promise",
      description:
        "Addiction treatment, detox, recovery meetings, and naloxone starting points for Mahoning and Trumbull Counties, Ohio.",
      intro:
        "This page points to treatment boards, local providers, recovery meetings, and naloxone listings already checked for this site. It is not medical advice, and it does not say that a program has an opening.",
      stepsTitle: "What to Do First",
      steps: [
        "If someone is in immediate danger or has stopped breathing, call 911.",
        "If you are in a mental health crisis, call or text 988.",
        "If you are not sure where to start, call 211, or use the Ohio CareLine listing.",
        "For Youngstown and Mahoning County, open the Youngstown addiction page. For Warren and Trumbull County, open the Warren addiction page.",
        "Ask the provider about treatment, detox, cost, and whether they can see you. This site does not list openings.",
      ],
      ids: ["ohio-careline", "samhsa-helpline", "findtreatment", "dawn-locations"],
      faqs: [
        [
          "Where do I start for rehab in Youngstown or Warren?",
          "Open the county page for where you live. Each page lists the local mental health and recovery board and providers this site has checked.",
        ],
        [
          "Does this site say which detox program is open?",
          "No. Call the provider or the county board and ask. Hours and openings are not listed here unless a checked listing already includes them.",
        ],
        [
          "Where can I ask about naloxone?",
          "Each county addiction page lists that county's Project DAWN naloxone listing, and this page links the Ohio Project DAWN location list.",
        ],
      ],
      related: [
        ["/help/addiction-help-youngstown/", "Addiction Help in Youngstown"],
        ["/help/addiction-help-warren-oh/", "Addiction Help in Warren, Ohio"],
        ["/resources/addiction-recovery/", "Addiction Treatment in the Resource Hub"],
        ["/resources/mental-health/", "Mental Health and Recovery"],
      ],
    },
    {
      slug: "addiction-help-youngstown",
      crumb: "Youngstown Addiction Help",
      parent: { name: "Addiction Help", path: "/help/addiction-help/" },
      eyebrow: "Youngstown and Mahoning County, Ohio",
      h1: "Addiction and Rehab Help in Youngstown",
      title: "Addiction and Rehab Help in Youngstown, OH | A Mother's Promise",
      description:
        "Addiction treatment, recovery, and naloxone starting points for Youngstown and Mahoning County, Ohio, from checked local and state listings.",
      intro:
        "This page is for people looking for rehab, detox, or addiction help in Youngstown and Mahoning County. It lists the local board, providers, meetings, and naloxone resources already checked for this site. Call and ask what is available.",
      stepsTitle: "What to Do First",
      steps: [
        "If someone is in immediate danger, call 911. For a mental health crisis, call or text 988.",
        "Call the Mahoning County Mental Health and Recovery Board treatment provider listing and ask where to start.",
        "You can also call Ohio CareLine or 211 if you are not sure which office to try.",
        "For naloxone information in Mahoning County, use the Project DAWN listing on this page.",
        "Ask each provider about detox, treatment, and cost. This page does not list openings or program hours.",
      ],
      ids: [
        "mahoning-mhrb-providers",
        "meridian-addiction",
        "coleman-mahoning",
        "flying-high",
        "aa-youngstown",
        "na-buckeye",
        "dawn-mahoning",
        "ohio-careline",
        "glenbeigh",
      ],
      faqs: [
        [
          "Where can I look for rehab in Youngstown?",
          "Start with the Mahoning County Mental Health and Recovery Board treatment provider listing, then call the providers on this page and ask what they offer.",
        ],
        [
          "Does this page list detox openings?",
          "No. It lists checked starting points. Call the provider and ask about detox and whether they can help now.",
        ],
        [
          "Who can I call after hours?",
          "For a mental health crisis, call or text 988. Ohio CareLine and 211 are also listed as starting points. This page does not add other after-hours numbers.",
        ],
      ],
      related: [
        ["/help/addiction-help-warren-oh/", "Addiction Help in Warren, Ohio"],
        ["/help/addiction-help/", "Addiction Help in Both Counties"],
        ["/resources/mahoning-county/", "Mahoning County Help"],
        ["/resources/mental-health/", "Mental Health and Recovery"],
      ],
    },
    {
      slug: "addiction-help-warren-oh",
      crumb: "Warren Addiction Help",
      parent: { name: "Addiction Help", path: "/help/addiction-help/" },
      eyebrow: "Warren and Trumbull County, Ohio",
      h1: "Addiction and Detox Help in Warren, Ohio",
      title: "Addiction and Detox Help in Warren, OH | A Mother's Promise",
      description:
        "Addiction treatment, detox, recovery, and naloxone starting points for Warren and Trumbull County, Ohio, from checked local and state listings.",
      intro:
        "This page is for people looking for detox, rehab, or addiction help in Warren and Trumbull County. It lists the local board, providers, meetings, and naloxone resources already checked for this site. Call and ask what is available.",
      stepsTitle: "What to Do First",
      steps: [
        "If someone is in immediate danger, call 911. For a mental health crisis, call or text 988.",
        "Call the Trumbull County Mental Health and Recovery Board listings on this page and ask where to start.",
        "You can also call Ohio CareLine or 211 if you are not sure which office to try.",
        "For naloxone information, use the Trumbull County Project DAWN listing. That listing did not show a phone number when this site checked it.",
        "Ask each provider about detox, treatment, and cost. This page does not list openings.",
      ],
      ids: [
        "trumbull-addiction-board",
        "trumbull-local-providers",
        "coleman-trumbull",
        "meridian-addiction",
        "flying-high",
        "aa-youngstown",
        "na-buckeye",
        "dawn-trumbull",
        "ohio-careline",
        "glenbeigh",
      ],
      faqs: [
        [
          "Where can I look for detox in Warren, Ohio?",
          "Start with the Trumbull County Mental Health and Recovery Board listings, then call the providers on this page and ask whether they offer detox.",
        ],
        [
          "Does this page promise a treatment opening?",
          "No. It is a directory of checked starting points. Call and ask.",
        ],
        [
          "Is there a phone number on the Trumbull Project DAWN listing?",
          "The listing on this site did not show a phone number when the links were checked. Open the official page, or call 211 if you need help finding naloxone information.",
        ],
      ],
      related: [
        ["/help/addiction-help-youngstown/", "Addiction Help in Youngstown"],
        ["/help/addiction-help/", "Addiction Help in Both Counties"],
        ["/resources/trumbull-county/", "Trumbull County Help"],
        ["/resources/mental-health/", "Mental Health and Recovery"],
      ],
    },
    {
      slug: "disability-services",
      crumb: "Disability Services",
      eyebrow: "Mahoning and Trumbull Counties, Ohio",
      h1: "Disability Services in Mahoning and Trumbull Counties",
      title: "Disability Services in Mahoning and Trumbull Counties, OH | A Mother's Promise",
      description:
        "Disability services for people with physical, sensory, developmental, mental health, brain injury, and autism-related disabilities in Mahoning and Trumbull Counties, Ohio.",
      intro:
        "A Mother's Promise is for people with all types of disabilities, and for seniors and families. This page points to county and state disability listings already checked for this site. It is not an application, and it does not decide who qualifies.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "If you live in Mahoning County, open the Mahoning disability page. If you live in Trumbull County, open the Trumbull disability page.",
        "For developmental disability services, the county board is a common first call. Other disabilities may start with a different office on the county page.",
        "Western Reserve Independent Living Center is listed for people with disabilities in both counties.",
        "Ask the office what help is available. This site does not set eligibility rules.",
      ],
      ids: ["wrilc", "ood-ohio", "disability-rights-ohio-dd", "ohio-dodd"],
      faqs: [
        [
          "Does this site cover only developmental disabilities?",
          "No. The Resource Hub includes help for physical, sensory, developmental, mental health, brain injury, and autism-related disabilities.",
        ],
        [
          "Which county page should I use?",
          "Use the Mahoning County page for Youngstown and Mahoning County. Use the Trumbull County page for Warren and Trumbull County.",
        ],
        [
          "Can A Mother's Promise open a disability case?",
          "No. This site is a directory. Contact the office on the listing.",
        ],
      ],
      related: [
        ["/help/disability-services-mahoning-county/", "Disability Services in Mahoning County"],
        ["/help/disability-services-trumbull-county/", "Disability Services in Trumbull County"],
        ["/resources/disability-services/", "Disability Services in the Resource Hub"],
        ["/welcome-home-project/", "The Welcome Home Project"],
      ],
    },
    {
      slug: "disability-services-mahoning-county",
      crumb: "Mahoning Disability Services",
      parent: { name: "Disability Services", path: "/help/disability-services/" },
      eyebrow: "Mahoning County, Ohio",
      h1: "Disability Services in Mahoning County",
      title: "Disability Services in Mahoning County, OH | A Mother's Promise",
      description:
        "Disability services in Mahoning County and Youngstown, Ohio, including the county developmental disabilities board, independent living help, and state disability offices.",
      intro:
        "This page lists disability help for Mahoning County, including Youngstown. It includes developmental disability services and other disability listings already checked for this site. Call the office and ask what applies to you.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "For developmental disability services, start with the Mahoning County Board of Developmental Disabilities.",
        "For independent living help, see Western Reserve Independent Living Center.",
        "For job help related to a disability, see Opportunities for Ohioans with Disabilities.",
        "If you need a ride to an appointment, the Mahoning transportation listings are linked from the related pages.",
      ],
      ids: [
        "mahoning-dd",
        "wrilc",
        "ood-ohio",
        "ood-bsvi",
        "ohio-deaf-association",
        "ohio-brain-injury",
        "ocali",
        "at-ohio",
        "ohio-relay",
        "disability-rights-ohio-dd",
        "ssa-disability",
        "direction-home",
      ],
      faqs: [
        [
          "Where do I start for disability services in Mahoning County?",
          "If the question is about developmental disability services, start with the Mahoning County Board of Developmental Disabilities. For other disabilities, use the other listings on this page or call 211.",
        ],
        [
          "Is there a separate disability page for Youngstown?",
          "No. Youngstown is in Mahoning County, so Youngstown searches use this county page.",
        ],
        [
          "Does this page decide who qualifies?",
          "No. Each office has its own rules. Call and ask.",
        ],
      ],
      related: [
        ["/help/disability-services-trumbull-county/", "Disability Services in Trumbull County"],
        ["/resources/transportation/", "Transportation"],
        ["/resources/mahoning-county/", "Mahoning County Help"],
        ["/help/senior-help-youngstown/", "Senior Help in Youngstown"],
      ],
    },
    {
      slug: "disability-services-trumbull-county",
      crumb: "Trumbull Disability Services",
      parent: { name: "Disability Services", path: "/help/disability-services/" },
      eyebrow: "Trumbull County, Ohio",
      h1: "Disability Services in Trumbull County",
      title: "Disability Services in Trumbull County, OH | A Mother's Promise",
      description:
        "Disability services in Trumbull County and Warren, Ohio, including the county developmental disabilities board, independent living help, and state disability offices.",
      intro:
        "This page lists disability help for Trumbull County, including Warren. It includes developmental disability services and other disability listings already checked for this site. Call the office and ask what applies to you.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "For developmental disability services, start with the Trumbull County Board of Developmental Disabilities.",
        "For independent living help, see Western Reserve Independent Living Center.",
        "For disability job help listed for Trumbull County, see the OhioMeansJobs Trumbull listing.",
        "If you need a ride, see Trumbull County senior and disabled transportation on the related transportation page.",
      ],
      ids: [
        "trumbull-dd",
        "wrilc",
        "ood-trumbull",
        "ood-ohio",
        "ood-bsvi",
        "ohio-deaf-association",
        "ohio-brain-injury",
        "ocali",
        "at-ohio",
        "ohio-relay",
        "disability-rights-ohio-dd",
        "ssa-disability",
        "direction-home",
      ],
      faqs: [
        [
          "Where do I start for disability services in Trumbull County?",
          "If the question is about developmental disability services, start with the Trumbull County Board of Developmental Disabilities. For other disabilities, use the other listings on this page or call 211.",
        ],
        [
          "Is there a separate disability page for Warren?",
          "No. Warren is in Trumbull County, so Warren searches use this county page.",
        ],
        [
          "Does this page decide who qualifies?",
          "No. Each office has its own rules. Call and ask.",
        ],
      ],
      related: [
        ["/help/disability-services-mahoning-county/", "Disability Services in Mahoning County"],
        ["/resources/transportation/", "Transportation"],
        ["/resources/trumbull-county/", "Trumbull County Help"],
        ["/help/senior-help-warren-oh/", "Senior Help in Warren, Ohio"],
      ],
    },
    {
      slug: "single-parent-help",
      crumb: "Single Parent Help",
      eyebrow: "Mahoning and Trumbull Counties, Ohio",
      h1: "Single Parent and Family Help in Mahoning and Trumbull Counties",
      title: "Single Parent Help in Mahoning and Trumbull Counties, OH | A Mother's Promise",
      description:
        "Child care, WIC, cash help, diapers, and family support starting points for single parents and families in Mahoning and Trumbull Counties, Ohio.",
      intro:
        "This page is for single parents and families looking for local help. It points to child care, WIC, cash assistance, and family listings already checked for this site. It does not say that anyone qualifies.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "If you live in Mahoning County, open the Mahoning single parent page. If you live in Trumbull County, open the Trumbull page.",
        "For food benefits for young children, see the WIC listings on the county page.",
        "For child care help, use the county child care listing and ask what documents they need.",
        "If you are not sure which program to ask about, call 211.",
      ],
      ids: ["wic-ohio", "childcare-jfs", "help-me-grow", "kinship-ohio"],
      faqs: [
        [
          "Where can a single parent start in Mahoning or Trumbull County?",
          "Open the county page for where you live. Those pages list child care, cash help, child support, and diaper resources this site has checked.",
        ],
        [
          "Does this site decide who qualifies for cash help or child care?",
          "No. The county or state office decides. This page only points to the official listings.",
        ],
        [
          "Is there a Youngstown-only single parent page?",
          "No. The checked family listings are county and state listings, so Youngstown searches use the Mahoning County page.",
        ],
      ],
      related: [
        ["/help/single-parent-help-mahoning-county/", "Single Parent Help in Mahoning County"],
        ["/help/single-parent-help-trumbull-county/", "Single Parent Help in Trumbull County"],
        ["/resources/single-parents-families/", "Single Parents and Families in the Resource Hub"],
        ["/help/food-help/", "Food Help"],
      ],
    },
    {
      slug: "single-parent-help-mahoning-county",
      crumb: "Mahoning Single Parent Help",
      parent: { name: "Single Parent Help", path: "/help/single-parent-help/" },
      eyebrow: "Mahoning County, Ohio",
      h1: "Single Parent Help in Mahoning County",
      title: "Single Parent Help in Mahoning County, OH | A Mother's Promise",
      description:
        "Single parent and family help in Mahoning County and Youngstown, Ohio, including WIC, child care assistance, PRC, child support, and diaper help.",
      intro:
        "This page lists family help for Mahoning County, including Youngstown. The listings are the ones already checked for this site. Call the office and ask what you need to bring. This page does not set eligibility rules.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "For WIC in Mahoning County, use the Mahoning County WIC listing and call the number on that listing.",
        "For child care help, call Mahoning County child care assistance and ask how to apply.",
        "For emergency family help, see the Mahoning County PRC and Ohio Works First listing. That listing did not show a phone number when this site checked it.",
        "For diapers, see the MYCAP diaper bank listing and ask whether help is available.",
      ],
      ids: [
        "wic-mahoning",
        "wic-ohio",
        "mahoning-childcare",
        "childcare-jfs",
        "mahoning-prc-owf",
        "owf-ohio",
        "prc-ohio",
        "csea-mahoning",
        "head-start-ohio",
        "mycap-diaper",
        "project-mkc-diapers",
        "help-me-grow",
        "kinship-direction-home",
      ],
      faqs: [
        [
          "Where is WIC help listed for Youngstown?",
          "This page lists Mahoning County WIC. Youngstown is in Mahoning County. Call the number on that listing.",
        ],
        [
          "Who handles child care assistance in Mahoning County?",
          "This directory lists Mahoning County child care assistance. Call and ask how to apply.",
        ],
        [
          "Does the Mahoning PRC listing show a phone number?",
          "No. That listing did not show a phone number when this site checked it. Open the official page, or call 211 for help finding the office.",
        ],
      ],
      related: [
        ["/help/single-parent-help-trumbull-county/", "Single Parent Help in Trumbull County"],
        ["/help/food-pantries-youngstown/", "Food Help in Youngstown"],
        ["/resources/mahoning-county/", "Mahoning County Help"],
        ["/help/rent-and-eviction-help-mahoning-county/", "Rent and Eviction Help in Mahoning County"],
      ],
    },
    {
      slug: "single-parent-help-trumbull-county",
      crumb: "Trumbull Single Parent Help",
      parent: { name: "Single Parent Help", path: "/help/single-parent-help/" },
      eyebrow: "Trumbull County, Ohio",
      h1: "Single Parent Help in Trumbull County",
      title: "Single Parent Help in Trumbull County, OH | A Mother's Promise",
      description:
        "Single parent and family help in Trumbull County and Warren, Ohio, including child care assistance, cash help, PRC, child support, and Head Start.",
      intro:
        "This page lists family help for Trumbull County, including Warren. The listings are the ones already checked for this site. Call the office and ask what you need to bring. This page does not set eligibility rules.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "For child care help, call Trumbull County child care assistance and ask how to apply.",
        "For cash assistance, use the Trumbull County cash assistance listing.",
        "For emergency PRC help, use the Trumbull County PRC listing and call the number on that listing.",
        "This site does not have a separate Trumbull WIC office listing. The Ohio WIC listing is on this page. Call 211 if you need the local office.",
      ],
      ids: [
        "wic-ohio",
        "trumbull-childcare",
        "childcare-jfs",
        "trumbull-cash",
        "trumbull-prc",
        "owf-ohio",
        "prc-ohio",
        "csea-trumbull",
        "head-start-ohio",
        "project-mkc-diapers",
        "help-me-grow",
        "kinship-direction-home",
      ],
      faqs: [
        [
          "Where should a single parent in Warren start?",
          "Warren is in Trumbull County. Start with the Trumbull listings on this page, or call 211 if you are not sure which office to try.",
        ],
        [
          "Who handles child care assistance in Trumbull County?",
          "This directory lists Trumbull County child care assistance. Call and ask how to apply.",
        ],
        [
          "Is there a Trumbull County WIC phone number on this site?",
          "No. This site lists Ohio WIC for Trumbull County searches. Call 211 if you need the local WIC office.",
        ],
      ],
      related: [
        ["/help/single-parent-help-mahoning-county/", "Single Parent Help in Mahoning County"],
        ["/help/food-pantries-warren-oh/", "Food Help in Warren, Ohio"],
        ["/resources/trumbull-county/", "Trumbull County Help"],
        ["/help/rent-and-eviction-help-trumbull-county/", "Rent and Eviction Help in Trumbull County"],
      ],
    },
    {
      slug: "senior-help",
      crumb: "Senior Help",
      eyebrow: "Mahoning and Trumbull Counties, Ohio",
      h1: "Senior Help in Mahoning and Trumbull Counties",
      title: "Senior Help in Mahoning and Trumbull Counties, OH | A Mother's Promise",
      description:
        "Senior help in Mahoning and Trumbull Counties, Ohio, including local aging offices, meals, HEAP heating help, Medicare counseling, and caregiver support.",
      intro:
        "This page points older adults and families to local senior offices, meal programs, heating help, and caregiver support already checked for this site. Use the Youngstown page or the Warren page for the county you are in.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "Direction Home of Eastern Ohio is the Area Agency on Aging for both counties. Call the number on that listing if you want help finding services.",
        "For Youngstown and Mahoning County, open the Youngstown senior page. For Warren and Trumbull County, open the Warren senior page.",
        "For heating bills, use the county HEAP page or the heating help guide.",
        "If an older adult may be in danger, the Resource Hub lists Adult Protective Services.",
      ],
      ids: ["direction-home", "oshiip", "direction-home-caregiver"],
      faqs: [
        [
          "Who is the Area Agency on Aging for these counties?",
          "Direction Home of Eastern Ohio is the Area Agency on Aging serving Mahoning and Trumbull Counties.",
        ],
        [
          "Where is HEAP heating help listed?",
          "Use the Mahoning or Trumbull heating help page, or the HEAP guide. Those pages point to the official application and the local energy office.",
        ],
        [
          "Does this page promise that a senior program will accept someone?",
          "No. Call the office and ask. This site is a directory.",
        ],
      ],
      related: [
        ["/help/senior-help-youngstown/", "Senior Help in Youngstown"],
        ["/help/senior-help-warren-oh/", "Senior Help in Warren, Ohio"],
        ["/guides/seniors-youngstown-warren/", "Senior Guide for Youngstown and Warren"],
        ["/help/heating-help-mahoning-county/", "Heating Help in Mahoning County"],
      ],
    },
    {
      slug: "senior-help-youngstown",
      crumb: "Youngstown Senior Help",
      parent: { name: "Senior Help", path: "/help/senior-help/" },
      eyebrow: "Youngstown and Mahoning County, Ohio",
      h1: "Senior Help in Youngstown",
      title: "Senior Help in Youngstown, OH | A Mother's Promise",
      description:
        "Senior help in Youngstown and Mahoning County, Ohio, including senior services, meals, caregiver support, Medicare counseling, and heating help.",
      intro:
        "This page is for older adults and families looking for senior help in Youngstown. Youngstown is in Mahoning County. The listings below are the senior resources this site has already checked.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "Call Mahoning County Senior Services or Direction Home of Eastern Ohio and ask where to start.",
        "For home-delivered meals, see the Mahoning County senior meal listing and Direction Home meal programs.",
        "For Medicare questions, Ohio Senior Health Insurance Information Program offers counseling. The listing shows the phone number this site checked.",
        "For heating help, open the Mahoning HEAP page.",
      ],
      ids: [
        "mahoning-senior-services",
        "direction-home",
        "mahoning-dd-aging-meals",
        "direction-home-meals",
        "direction-home-caregiver",
        "oshiip",
        "mahoning-senior-levy",
        "passport",
        "ohio-home-care-waiver",
        "wrta-ada",
        "mahoning-aps",
      ],
      faqs: [
        [
          "Where can I find senior services in Youngstown?",
          "Start with Mahoning County Senior Services or Direction Home of Eastern Ohio. Both are listed on this page with the phone numbers this site checked.",
        ],
        [
          "Who lists Meals on Wheels for Mahoning County?",
          "This page lists the Mahoning County senior meals and Meals on Wheels listing. Call and ask whether the program fits.",
        ],
        [
          "Where is HEAP help for Mahoning County?",
          "Open the Mahoning heating help page. It points to the state application and the local energy assistance provider listing.",
        ],
      ],
      related: [
        ["/help/senior-help-warren-oh/", "Senior Help in Warren, Ohio"],
        ["/help/heating-help-mahoning-county/", "Heating Help in Mahoning County"],
        ["/guides/seniors-youngstown-warren/", "Senior Guide for Youngstown and Warren"],
        ["/resources/mahoning-county/", "Mahoning County Help"],
      ],
    },
    {
      slug: "senior-help-warren-oh",
      crumb: "Warren Senior Help",
      parent: { name: "Senior Help", path: "/help/senior-help/" },
      eyebrow: "Warren and Trumbull County, Ohio",
      h1: "Senior Help in Warren, Ohio",
      title: "Senior Help in Warren, OH | A Mother's Promise",
      description:
        "Senior help in Warren and Trumbull County, Ohio, including the senior service unit, meal delivery, caregiver support, Medicare counseling, and heating help.",
      intro:
        "This page is for older adults and families looking for senior help in Warren. Warren is in Trumbull County. The listings below are the senior resources this site has already checked.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "Call the Trumbull County Senior Service Unit or Direction Home of Eastern Ohio and ask where to start.",
        "For meal delivery, see Trumbull Mobile Meals and Direction Home meal programs.",
        "For Medicare questions, use the Ohio Senior Health Insurance Information Program listing.",
        "For heating help, open the Trumbull HEAP page.",
      ],
      ids: [
        "trumbull-senior-unit",
        "direction-home",
        "trumbull-mobile-meals",
        "direction-home-meals",
        "direction-home-caregiver",
        "oshiip",
        "passport",
        "ohio-home-care-waiver",
        "trumbull-senior-transport",
        "trumbull-aps",
      ],
      faqs: [
        [
          "Where can I find senior services in Warren, Ohio?",
          "Start with the Trumbull County Senior Service Unit or Direction Home of Eastern Ohio. Both are listed on this page.",
        ],
        [
          "Who delivers meals in Trumbull County?",
          "This page lists Trumbull Mobile Meals. Call and ask whether the program can help.",
        ],
        [
          "Where is HEAP help for Trumbull County?",
          "Open the Trumbull heating help page. It points to the state application and Trumbull Community Action Program.",
        ],
      ],
      related: [
        ["/help/senior-help-youngstown/", "Senior Help in Youngstown"],
        ["/help/heating-help-trumbull-county/", "Heating Help in Trumbull County"],
        ["/guides/seniors-youngstown-warren/", "Senior Guide for Youngstown and Warren"],
        ["/resources/trumbull-county/", "Trumbull County Help"],
      ],
    },
    {
      slug: "heating-help-mahoning-county",
      crumb: "Mahoning Heating Help",
      eyebrow: "Mahoning County, Ohio",
      h1: "HEAP and Heating Help in Mahoning County",
      title: "HEAP and Heating Help in Mahoning County, OH | A Mother's Promise",
      description:
        "HEAP and heating help for Mahoning County and Youngstown, Ohio, with links to the official application, the local provider listing, and the plain-language HEAP guide.",
      intro:
        "People search for HEAP in Mahoning County and for the local HEAP office. This page points to the official application and the local provider listing already checked for this site. It is not an application, and it does not decide who qualifies.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "Read the heating help guide if you want the plain-language steps and the documents the official fact sheet lists.",
        "Use the Ohio energy assistance application listing to start an application.",
        "The state listing for the Mahoning and Youngstown area is Mahoning Youngstown Community Action Partnership. That listing did not show a local phone number when this site checked it.",
        "If you have a shutoff notice, ask the local office about winter crisis help, and read the Consumers' Counsel utility assistance listing.",
      ],
      ids: ["ohio-energy-apply", "ohio-energy-assistance", "mycap-provider", "occ-utility-assistance", "mahoning-jfs"],
      faqs: [
        [
          "Where do I apply for HEAP in Mahoning County?",
          "Start with the official Ohio energy assistance application listing. The local provider listing for the Mahoning and Youngstown area is also on this page.",
        ],
        [
          "Does the MYCAP listing on this site show a phone number?",
          "No. The state listing checked for this site did not show a local phone number. Open the listing, or call 211 if you need help finding the office.",
        ],
        [
          "Does this page say who qualifies for HEAP?",
          "No. The official HEAP pages list the rules. The heating help guide explains where to read them.",
        ],
      ],
      related: [
        ["/guides/heating-help-heap/", "Heating Help Guide"],
        ["/help/heating-help-trumbull-county/", "Heating Help in Trumbull County"],
        ["/resources/heating-help/", "Utility and Heating Assistance"],
        ["/help/senior-help-youngstown/", "Senior Help in Youngstown"],
      ],
    },
    {
      slug: "heating-help-trumbull-county",
      crumb: "Trumbull Heating Help",
      eyebrow: "Trumbull County, Ohio",
      h1: "HEAP and Heating Help in Trumbull County",
      title: "HEAP and Heating Help in Trumbull County, OH | A Mother's Promise",
      description:
        "HEAP and heating help for Trumbull County and Warren, Ohio, with links to the official application, Trumbull Community Action Program, and the plain-language HEAP guide.",
      intro:
        "People search for HEAP in Trumbull County and for the local HEAP office. This page points to the official application and Trumbull Community Action Program, already checked for this site. It is not an application, and it does not decide who qualifies.",
      stepsTitle: "What to Do First",
      steps: [
        ...safetySteps,
        "Read the heating help guide if you want the plain-language steps.",
        "Use the Ohio energy assistance application listing to start an application.",
        "Trumbull Community Action Program says clients need to schedule an appointment. The phone numbers on that listing are the numbers this site checked.",
        "If you have a shutoff notice, ask about winter crisis help, and read the Consumers' Counsel utility assistance listing.",
      ],
      ids: ["ohio-energy-apply", "ohio-energy-assistance", "tcap-client-services", "occ-utility-assistance", "trumbull-jfs"],
      faqs: [
        [
          "Where do I apply for HEAP in Trumbull County?",
          "Start with the official Ohio energy assistance application listing, and use the Trumbull Community Action Program listing to ask about a local appointment.",
        ],
        [
          "Does Trumbull Community Action Program ask people to schedule an appointment?",
          "Yes. The client services listing says all clients need to schedule an appointment. Use the phone numbers on that listing.",
        ],
        [
          "Does this page say who qualifies for HEAP?",
          "No. The official HEAP pages list the rules. The heating help guide explains where to read them.",
        ],
      ],
      related: [
        ["/guides/heating-help-heap/", "Heating Help Guide"],
        ["/help/heating-help-mahoning-county/", "Heating Help in Mahoning County"],
        ["/resources/heating-help/", "Utility and Heating Assistance"],
        ["/help/senior-help-warren-oh/", "Senior Help in Warren, Ohio"],
      ],
    },
    {
      slug: "rent-and-eviction-help-mahoning-county",
      crumb: "Mahoning Rent and Eviction Help",
      eyebrow: "Mahoning County, Ohio",
      h1: "Rent and Eviction Help in Mahoning County",
      title: "Rent and Eviction Help in Mahoning County, OH | A Mother's Promise",
      description:
        "Rent assistance and eviction help for Mahoning County and Youngstown, Ohio, including legal aid, Ohio Legal Help, housing offices, and local emergency help.",
      intro:
        "People search for rent assistance and eviction help in Youngstown and Mahoning County. This page lists the legal, housing, and emergency resources already checked for this site. It is not legal advice, and it does not say that rent help is available.",
      stepsTitle: "What to Do First",
      steps: [
        "If you received a notice to leave or a court date, read the Ohio Legal Help eviction page and consider calling Community Legal Aid. Do not ignore court papers.",
        "Call 211 if you are not sure which office to try.",
        "Catholic Charities Regional Agency lists help with rent and utilities. Call and ask whether help is available.",
        "Mahoning County PRC is listed for emergency help for eligible families. That listing did not show a phone number when this site checked it.",
        "If you have nowhere to stay, use the Youngstown shelter page.",
      ],
      ids: [
        "eviction-ohio",
        "community-legal-aid",
        "ohio-legal-help",
        "catholic-charities",
        "mahoning-prc-owf",
        "ymha",
        "svdp-mahoning-help",
        "mahoning-jfs",
      ],
      faqs: [
        [
          "Where can I look for rent assistance in Youngstown?",
          "Start with Catholic Charities Regional Agency, Mahoning County PRC, and 211. This site does not list a separate rent program beyond the checked listings on this page.",
        ],
        [
          "Who can explain an eviction notice?",
          "Ohio Legal Help has an eviction page, and Community Legal Aid offers free civil legal help for eligible people. This site does not give legal advice.",
        ],
        [
          "What if I may lose my housing tonight?",
          "Use the Youngstown emergency shelter page and call 211. If you are in danger, call 911.",
        ],
      ],
      related: [
        ["/help/rent-and-eviction-help-trumbull-county/", "Rent and Eviction Help in Trumbull County"],
        ["/help/emergency-shelter-youngstown/", "Emergency Shelter in Youngstown"],
        ["/help/help-after-a-fire-or-crisis/", "Help After a Fire or Crisis"],
        ["/resources/legal-aid/", "Legal Aid"],
      ],
    },
    {
      slug: "rent-and-eviction-help-trumbull-county",
      crumb: "Trumbull Rent and Eviction Help",
      eyebrow: "Trumbull County, Ohio",
      h1: "Rent and Eviction Help in Trumbull County",
      title: "Rent and Eviction Help in Trumbull County, OH | A Mother's Promise",
      description:
        "Rent assistance and eviction help for Trumbull County and Warren, Ohio, including legal aid, Ohio Legal Help, housing offices, and local emergency help.",
      intro:
        "People search for rent assistance and housing help in Warren and Trumbull County. This page lists the legal, housing, and emergency resources already checked for this site. It is not legal advice, and it does not say that rent help is available.",
      stepsTitle: "What to Do First",
      steps: [
        "If you received a notice to leave or a court date, read the Ohio Legal Help eviction page and consider calling Community Legal Aid. Do not ignore court papers.",
        "Call 211 if you are not sure which office to try.",
        "Catholic Charities Regional Agency lists help with rent and utilities, and its listing mentions a Warren office. Call and ask whether help is available.",
        "Trumbull County PRC is listed for emergency help. St. Vincent de Paul in Trumbull County is listed for food, rent, utilities, and other urgent needs.",
        "If you have nowhere to stay, use the Warren shelter page.",
      ],
      ids: [
        "eviction-ohio",
        "community-legal-aid",
        "ohio-legal-help",
        "catholic-charities",
        "trumbull-prc",
        "tmha",
        "svdp-trumbull-help",
        "trumbull-coordinated-entry",
        "trumbull-jfs",
      ],
      faqs: [
        [
          "Where can I look for rent assistance in Warren, Ohio?",
          "Start with Catholic Charities Regional Agency, Trumbull County PRC, St. Vincent de Paul help in Trumbull County, and 211. Call and ask whether help is available.",
        ],
        [
          "Who can explain an eviction notice?",
          "Ohio Legal Help has an eviction page, and Community Legal Aid offers free civil legal help for eligible people. This site does not give legal advice.",
        ],
        [
          "What if I may lose my housing tonight?",
          "Use the Warren emergency shelter page and call 211. If you are in danger, call 911.",
        ],
      ],
      related: [
        ["/help/rent-and-eviction-help-mahoning-county/", "Rent and Eviction Help in Mahoning County"],
        ["/help/emergency-shelter-warren-oh/", "Emergency Shelter in Warren, Ohio"],
        ["/help/help-after-a-fire-or-crisis/", "Help After a Fire or Crisis"],
        ["/resources/legal-aid/", "Legal Aid"],
      ],
    },
    {
      slug: "help-after-a-fire-or-crisis",
      crumb: "Help After a Fire or Crisis",
      eyebrow: "Mahoning and Trumbull Counties, Ohio",
      h1: "Help After a House Fire or Crisis",
      title: "Help After a House Fire or Crisis in Mahoning and Trumbull Counties, OH | A Mother's Promise",
      description:
        "Where to start after a home fire, eviction, or other crisis in Mahoning and Trumbull Counties, Ohio, including Red Cross, shelter, and local emergency listings.",
      intro:
        "This site does not have enough separate fire-only listings to make a useful page for each city. This page covers both counties. It points to Red Cross fire help, local emergency listings, and shelter pages already checked for this site. A Mother's Promise is not giving out household items yet.",
      stepsTitle: "What to Do First",
      steps: [
        "If anyone is hurt or in danger, call 911. Get to a safe place first.",
        "Read the Red Cross page on help after a home fire, and contact the Red Cross as that page directs.",
        "Call 211 if you need a local place to stay, food, or clothing.",
        "If you are in Mahoning County and need shelter, use the Youngstown shelter page. If you are in Trumbull County, use the Warren shelter page.",
        "For furniture or household help, see the St. Vincent de Paul listings for your county and ask what is available. This site does not say that items are in stock.",
      ],
      ids: [
        "red-cross-fire",
        "red-cross-disaster",
        "catholic-charities",
        "svdp-mahoning-help",
        "svdp-trumbull-help",
        "svdp-furniture",
        "mahoning-coc",
        "trumbull-coordinated-entry",
      ],
      faqs: [
        [
          "Who should I contact after a house fire?",
          "Call 911 if anyone is in danger. Then use the Red Cross fire help listing and call 211 for local shelter, food, or clothing.",
        ],
        [
          "Is there a separate fire-help page for each city?",
          "No. The checked fire listings are the Red Cross pages plus county emergency listings, so both counties use this page.",
        ],
        [
          "Can A Mother's Promise replace furniture after a fire?",
          "Not yet. The project may help later with a bedroom or home after a crisis, but requests are not open. Use the listings on this page for help you can ask about now.",
        ],
      ],
      related: [
        ["/help/emergency-shelter/", "Emergency Shelter"],
        ["/help/rent-and-eviction-help-mahoning-county/", "Rent and Eviction Help in Mahoning County"],
        ["/help/rent-and-eviction-help-trumbull-county/", "Rent and Eviction Help in Trumbull County"],
        ["/guides/bedroom-furniture-help/", "Bedroom and Furniture Help Guide"],
      ],
    },
  ];

  const indexFaqs = [
    [
      "What is on the Local Help pages?",
      "These pages gather checked listings for shelter, food, addiction help, disability services, single parents, seniors, heating help, rent and eviction, and help after a fire or crisis.",
    ],
    [
      "Do these pages replace a call to the office?",
      "No. They are a directory. Confirm hours, eligibility, and phone numbers with each provider.",
    ],
    [
      "Why are some cities on a county page?",
      "This site only makes a separate page when the checked listings support it. Boardman, Austintown, Niles, Girard, Struthers, and Canfield searches are covered on the county or nearby city page named in the keyword notes.",
    ],
  ];

  const groups = [
    ["Shelter Tonight", [["/help/emergency-shelter-youngstown/", "Emergency Shelter in Youngstown"], ["/help/emergency-shelter-warren-oh/", "Emergency Shelter in Warren, Ohio"]]],
    ["Food Help", [["/help/food-pantries-youngstown/", "Food Help in Youngstown"], ["/help/food-pantries-warren-oh/", "Food Help in Warren, Ohio"]]],
    ["Addiction Help", [["/help/addiction-help-youngstown/", "Addiction Help in Youngstown"], ["/help/addiction-help-warren-oh/", "Addiction Help in Warren, Ohio"]]],
    ["Disability Services", [["/help/disability-services-mahoning-county/", "Disability Services in Mahoning County"], ["/help/disability-services-trumbull-county/", "Disability Services in Trumbull County"]]],
    ["Single Parents", [["/help/single-parent-help-mahoning-county/", "Single Parent Help in Mahoning County"], ["/help/single-parent-help-trumbull-county/", "Single Parent Help in Trumbull County"]]],
    ["Seniors", [["/help/senior-help-youngstown/", "Senior Help in Youngstown"], ["/help/senior-help-warren-oh/", "Senior Help in Warren, Ohio"]]],
    ["Heating Help", [["/help/heating-help-mahoning-county/", "HEAP Help in Mahoning County"], ["/help/heating-help-trumbull-county/", "HEAP Help in Trumbull County"]]],
    ["Rent, Eviction, and Crisis", [["/help/rent-and-eviction-help-mahoning-county/", "Rent and Eviction Help in Mahoning County"], ["/help/rent-and-eviction-help-trumbull-county/", "Rent and Eviction Help in Trumbull County"], ["/help/help-after-a-fire-or-crisis/", "Help After a Fire or Crisis"]]],
  ];

  await writePage(
    "help/index.html",
    shell({
      title: "Local Help in Mahoning and Trumbull Counties, OH | A Mother's Promise",
      description:
        "Local help pages for shelter, food, addiction, disability services, single parents, seniors, heating, rent, and crisis help in Mahoning and Trumbull Counties, Ohio.",
      path: "/help/",
      current: "help",
      jsonLd: [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
            { "@type": "ListItem", position: 2, name: "Local Help", item: absUrl("/help/") },
          ],
        },
        faqLd(indexFaqs),
      ],
      main: `    <section class="page-hero wrap" aria-labelledby="page-title">
      <p class="crumb"><a href="/">Home</a> · <span>Local Help</span></p>
      <p class="eyebrow">Mahoning and Trumbull Counties, Ohio</p>
      <h1 id="page-title">Local Help</h1>
      <p class="lede">These pages point to official and well-established help. They are a directory, not an endorsement, and not a promise that a program can take you today.</p>
      <p class="meta">Links last checked: ${esc(checked)}.</p>
    </section>
    <div class="wrap help-page">
      ${groups
        .map(
          ([heading, links], index) => `<section class="section" aria-labelledby="help-group-${index}">
        <h2 id="help-group-${index}">${esc(heading)}</h2>
        ${relatedHtml(links)}
      </section>`
        )
        .join("\n")}
      <section class="section" aria-labelledby="help-faq-title">
        <h2 id="help-faq-title">Questions</h2>
        ${faqHtml(indexFaqs)}
      </section>
      <section class="section">
        <p>${esc(data.disclaimer)}</p>
        <p>A Mother's Promise is a community project in its early stages. This site does not accept donations.</p>
        <p>In an emergency call 911. For a mental health crisis call or text 988. If you are not sure where to start, call 211.</p>
      </section>
    </div>`,
    }),
    "/help/"
  );

  for (const page of pages) {
    await writeHelpPage(page);
  }
}
