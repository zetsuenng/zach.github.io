# Putting your woodworking site online

You do this once. After that, you post from a form in your browser.

## 1. Create the home for your site

1. Sign up or sign in at https://github.com. Your username becomes part of the address, so pick one you like.
2. Choose **+**, then **New repository**. Name it `USERNAME.github.io`, using your own username. Set it to **Public** and turn on **Add README**. Create it.
3. In the repository, open **Settings**, then **Pages**. Under **Source**, choose **GitHub Actions**.

## 2. Add the files

1. Back on the repository's **Code** tab, choose **Add file**, then **Upload files**.
2. Unzip the download, open the folder, select everything inside it and drag it onto the page. Choose **Commit changes**.
3. Choose **Add file**, then **Create new file**. Name it `.pages.yml` (it starts with a dot). Paste in everything from `setup/posting-form.txt` and commit.
4. Create one more new file, named `.github/workflows/publish.yml`. Paste in everything from `setup/publishing.txt` and commit.

Open the **Actions** tab. When the run has a green check, your site is live at `https://USERNAME.github.io`.

## 3. Post a project

1. Go to https://app.pagescms.org and sign in with GitHub. Install its GitHub app when asked, and give it only this repository.
2. Open the repository, then **Projects**, and add an entry. Only the name is required. Leave **Show on the site** on, and save.
3. The site rebuilds itself after each save. If a project doesn't appear, look at the latest run in the **Actions** tab.

**Site text** in the same place changes the site name, introduction and About section.

## Good to know

- The repository is public, so the original photos and any hidden drafts in it can be seen by someone who looks there. Phone photos can carry the location where they were taken. The website's own copies have that removed, but the originals don't, so turn off location when you share or export photos you upload.
- Photos need to be JPG, PNG or WebP, up to 20 MB. iPhone HEIC photos need converting to JPG first.
- To use your own address, buy a domain and add it under **Settings**, then **Pages**, then **Custom domain**.
