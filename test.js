let btn = document.getElementById("search");
btn.addEventListener("click", async function () {
    let name = document.getElementById("username").value;
    let info = await profile(name);
    let [rat, top, lang] = await problems(name);
    let cont = await contest(name);
    document.body.innerHTML = '';
    let handle = document.createElement("h1");
    handle.textContent = ` ${name} `;
    handle.classList.add("main-title");
    document.body.append(handle);

    let div1 = document.createElement("div");
    div1.classList.add("card");
    div1.classList.add("profile");

    let prof = document.createElement("h3");
    prof.textContent = "Profile";
    prof.classList.add("section-title");
    div1.append(prof);

    for (let i of info) {
        let para = document.createElement("p");
        para.textContent = ` ${i[0]} : ${i[1]} `;
        para.classList.add("info-item");
        div1.append(para);
    }
    document.body.append(div1);

    let div2 = document.createElement("div");
    div2.classList.add("card");
    div2.classList.add("contests");

    let c = document.createElement("h3");
    c.textContent = "Contest history";
    c.classList.add("section-title");
    div2.append(c);

    let p = document.createElement("p");
    p.textContent = ` Contests participated in: ${cont.size} `;
    p.classList.add("info-item");
    div2.append(p);
    let co = Array.from(cont);
    for (let i = co.length - 1; i > Math.max(co.length - 10, -1); i--) {
        let para = document.createElement("p");
        para.textContent = ` In ${co[i][0]}, your rating became ${co[i][1]} `;
        para.classList.add("info-item");
        div2.append(para);
    }
    document.body.append(div2);

    let div3 = document.createElement("div");
    div3.classList.add("card");
    div3.classList.add("languages");

    let l = document.createElement("p");
    l.textContent = "Languages used";
    l.classList.add("section-title");
    div3.append(l);
    let la = Array.from(lang);
    la.sort((a, b) => b[1] - a[1]);
    for (let i = 0; i < Math.min(la.length, 10); i++) {
        let para = document.createElement("p");
        para.textContent = ` ${la[i][0]} `;
        para.classList.add("info-item");
        div3.append(para);
    }
    document.body.append(div3);

    let div4 = document.createElement("div");
    div4.classList.add("card");
    div4.classList.add("solved");

    let t = document.createElement("p");
    t.textContent = "Problems solved by rating";
    t.classList.add("section-title");
    div4.append(t);
    let rt = Array.from(rat);
    rt.sort((a, b) => b[1] - a[1]);
    for (let i = 0; i < Math.min(rt.length, 10); i++) {
        let para = document.createElement("p");
        para.textContent = `Rating ${rt[i][0]}: ${rt[i][1]} solved `;
        para.classList.add("info-item");
        div4.append(para);
    }
    document.body.append(div4);

    let div5 = document.createElement("div");
    div5.classList.add("card");
    div5.classList.add("topics");

    let r = document.createElement("p");
    r.textContent = "Solved topics";
    r.classList.add("section-title");
    div5.append(r);
    let tp = Array.from(top);
    tp.sort((a, b) => b[1] - a[1]);
    for (let i = 0; i < Math.min(tp.length, 10); i++) {
        let para = document.createElement("p");
        para.textContent = ` ${tp[i][0]}: ${tp[i][1]} solved `;
        para.classList.add("info-item");
        div5.append(para);
    }
    document.body.append(div5);
});

function contest(name) {
    return fetch(` https://codeforces.com/api/user.rating?handle=${name} `)
        .then((res) => res.json())
        .then((res) => res.result)
        .then((res) => {
            let contests = new Map();
            for (let info of res)
                contests.set(info["contestName"], info["newRating"]);
            return contests;
        }).catch(() => alert("User not found"));
}
function problems(name) {
    let pro = new Set();
    let rating = new Map();
    let topic = new Map();
    let language = new Map();
    let promise = new Promise(function (res, rej) {
        let req = new XMLHttpRequest();
        req.open("GET", ` https://codeforces.com/api/user.status?handle=${name} `);
        req.send();
        req.onload = () => {
            if (req.readyState == 4 && req.status == 200)
                res(JSON.parse(req.responseText));
            else
                rej("User not found");
        };
    })
        .then((res) => res.result)
        .then(
            (res) => {
                for (let info of res) {
                    let test = info["problem"]["contestId"] + info["problem"]["index"];
                    if (pro.has(test) == false && info.verdict == "OK") {
                        language.set(info["programmingLanguage"], (language.get(info["programmingLanguage"]) || 0) + 1);
                        if (info["problem"]["rating"])
                            rating.set(info["problem"]["rating"], (rating.get(info["problem"]["rating"]) || 0) + 1);
                        for (let tag of info["problem"]["tags"])
                            topic.set(tag, (topic.get(tag) || 0) + 1);
                        pro.add(test);
                    }
                }
                return [rating, topic, language]
            },
        ).catch((rej) => alert(rej));
    return promise;
};
function profile(name) {
    return fetch(` https://codeforces.com/api/user.info?handles=${name} `)
        .then((res) => res.json())
        .then((res) => res.result[0])
        .then((res) => {
            let information = new Map([
                ["firstName", ""],
                ["lastName", ""],
                ["handle", ""],
                ["country", ""],
                ["city", ""],
                ["maxRating", ""],
                ["rating", ""],
                ["maxRank", ""],
                ["rank", ""],]);
            for (let key in res) {
                if (information.has(key))
                    information.set(key, res[key]);
            }
            return information;
        })
        .catch(() => alert("User not found"));

}
// Added: pressing Enter searches instead of reloading the page
document.getElementById("search-form").addEventListener("submit", function (e) {
    e.preventDefault();
    btn.click();
});