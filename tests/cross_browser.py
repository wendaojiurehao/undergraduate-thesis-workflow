"""Check Firefox and native Safari on a disposable localhost origin."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from selenium import webdriver
from selenium.common.exceptions import StaleElementReferenceException
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.common.by import By


def check(driver, url):
    wait = WebDriverWait(driver, 15)
    driver.get(url + "#project")

    def element(css):
        return wait.until(lambda d: d.find_element(By.CSS_SELECTOR, css))

    def click(action):
        element(f'[data-act="{action}"]').click()

    element("#topic").send_keys("First")
    click("create")
    element("#newTitle").send_keys("Second")
    click("confirmNew")
    assert element("#topic").get_attribute("value") == "Second"
    # Switching projects replaces the menu. Locate options from the document
    # on each switch, avoiding Safari's second, element-scoped XPath lookup.
    project_wait = WebDriverWait(driver, 15, ignored_exceptions=(StaleElementReferenceException,))
    for title in ("First", "Second") * 3:
        option = project_wait.until(
            lambda d: next((o for o in d.find_elements(By.CSS_SELECTOR, "#projectId option")
                            if o.text.endswith(" · " + title)), None),
            f"Missing project option: {title}",
        )
        option.click()
        project_wait.until(
            lambda d: d.find_element(By.ID, "topic").get_attribute("value") == title,
            f"Topic did not switch to {title}",
        )
        assert element("#projectId option:checked").text.endswith(" · " + title)
        assert driver.execute_script("return JSON.parse(backup()).project.topic") == title
    driver.refresh()
    assert element("#topic").get_attribute("value") == "Second"
    # Observe the generated link through the DOM. WebDriver globals can be
    # isolated from page scripts, particularly in Firefox.
    for kind in ("plan", "proposal", "feedback", "defense"):
        button = element(f'[data-act="wordExport"][data-val="{kind}"]')
        driver.execute_script("""
            const button = arguments[0];
            document.addEventListener('click', function capture(event) {
                if (!event.target.matches('a[download]')) return;
                event.preventDefault();
                document.removeEventListener('click', capture, true);
                button.dataset.filename = event.target.download;
                button.dataset.protocol = event.target.protocol;
            }, true);
        """, button)
        button.click()
        assert button.get_attribute("data-filename") == f"thesis-{kind}.docx", kind
        assert button.get_attribute("data-protocol") == "blob:"
        mime, size = driver.execute_script("""
            const blob = wordDocument(wordBlocks(arguments[0]));
            return [blob.type, blob.size];
        """, kind)
        assert mime == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        assert size > 0
    driver.get(url + "#study")
    element('.phase[open] input').click()
    assert driver.execute_script("return JSON.parse(backup()).project.gates.length") == 1
    click("feedback")
    element('[name="note"]').send_keys("Review figures")
    element('#recordForm [type="submit"]').click()
    assert "Review figures" in element(".record").text
    driver.get(url + "#plan")
    element("#date")
    driver.execute_script("""
        const date = document.getElementById('date');
        date.value = '2028-03-07';
        date.dispatchEvent(new Event('change', {bubbles: true}));
    """)
    assert len(driver.find_elements(By.CSS_SELECTOR, ".gantt-track circle")) == 10
    assert "2028-02-29" in element("#ganttBody").text
    element('[data-task="0"]').click()
    assert len(driver.find_elements(By.CSS_SELECTOR, ".gantt-row.done")) == 1
    element("#newTask").send_keys("Check notes")
    click("add")
    assert "Check notes" in element("#view").text
    page_name = element("#view").get_attribute("aria-label")
    click("find")
    element("#term").send_keys(page_name, Keys.ENTER)
    wait.until(lambda d: d.switch_to.active_element.get_attribute("id") == "view",
               "Selecting the current page should focus its main content")
    driver.get(url + "#skills")
    element("#query").send_keys("sample size scenarios")
    element('.star[data-val="24"]').click()
    assert driver.execute_script("return JSON.parse(backup(true)).projects.length") == 2
    print(driver.capabilities["browserName"], driver.capabilities["browserVersion"], "passed")


def main(browser):
    site = Path(__file__).resolve().parents[1] / "site"
    assert (site / "index.html").is_file()
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(site))) as http:
        Thread(target=http.serve_forever, daemon=True).start()
        try:
            if browser == "firefox":
                options = webdriver.FirefoxOptions()
                options.add_argument("-headless")
                driver = webdriver.Firefox(options=options)
            elif browser == "safari":
                driver = webdriver.Safari()
            else:
                raise ValueError(browser)
            with driver:
                check(driver, f"http://127.0.0.1:{http.server_port}/")
        finally:
            http.shutdown()


if __name__ == "__main__":
    main(sys.argv[1])
