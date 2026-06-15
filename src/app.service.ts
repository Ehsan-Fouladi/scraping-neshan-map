import { HttpStatus, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import { PlaceData } from './dto/map.dto';

@Injectable()
export class AppService implements OnModuleInit, OnModuleDestroy {
    private browser!: puppeteer.Browser;

    // config puppeteer launcher 
    async onModuleInit() {
        // launch in shell
        // this.browser = await puppeteer.launch({
        //     headless: "shell",
        //     executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        //     args: ['--no-sandbox', '--disable-setuid-sandbox']
        // });

        // launch development in chrome
        this.browser = await puppeteer.launch({
            headless: false,
            executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        });
    }

    async onModuleDestroy() {
        await this.browser.close();
    }

    async getLocation(search: string) {
        const page = await this.browser.newPage();
        await page.setExtraHTTPHeaders({ "Content-Type": 'text/plain' });
        await page.goto(`https://neshan.org/maps`, { waitUntil: 'networkidle0' });

        const searchInputSelector = 'input[type="search"]';

        try {
            await page.waitForSelector(searchInputSelector, { timeout: 4000 });

            await page.type(searchInputSelector, search, { delay: 400 });

            await page.keyboard.press('Enter');

            await page.waitForSelector('div.nrFZBE4', { timeout: 1500 });

        } catch (error) {
            console.log("Error in searching:", error);
            return {
                status: HttpStatus.BAD_REQUEST,
                message: "نقشه لود نشد یا کلمه پیدا نشد"
            };
        }

        const result: PlaceData[] = [];

        await page.waitForSelector('div.nrFZBE4', { timeout: 10000 });

        let elementsCount = (await page.$$('div.nrFZBE4')).length;

        for (let i = 0; i < elementsCount; i++) {
            await page.waitForSelector('div.nrFZBE4', { timeout: 10000 });
            const elements = await page.$$('div.nrFZBE4');
            const el = elements[i];

            const titleElement = await el.$('div.VtOzPyM > div.QDSxX77 > div.WKMp5zo > h2 > a');
            const scoreElement = await el.$('div.VtOzPyM > div.QDSxX77 > div.kw9CT0k > span.J305Eoo');
            const voteElement = await el.$('div.VtOzPyM > div.QDSxX77 > div.kw9CT0k > span.I2PZjZG');
            const addressElement = await el.$('div.VtOzPyM > div.QDSxX77 > span.xz2hYYU');

            const title = titleElement ? await titleElement.evaluate(e => e.textContent?.trim() || 'ندارد') : 'ندارد';
            const score = scoreElement ? await scoreElement.evaluate(e => e.textContent?.trim() || 'ندارد') : 'ندارد';
            const vote = voteElement ? await voteElement.evaluate(e => e.textContent?.trim() || 'ندارد') : 'ندارد';
            const address = addressElement ? await addressElement.evaluate(e => e.textContent?.trim() || 'ندارد') : 'ندارد';

            let phoneNumber: string | undefined;
            const buttonElement = await el.$("div.ds_Ln5J");

            try {
                if (buttonElement) {
                    const btnIndex = await buttonElement.evaluate((link) => {
                        const buttons = link.querySelectorAll("button.ObLNDx8");
                        const arr = Array.from(buttons);
                        return arr.findIndex(
                            (btn) => btn.querySelector("span")?.textContent?.trim() === "تماس"
                        );
                    });

                    if (btnIndex !== -1) {
                        const callButtons = await buttonElement.$$("button.ObLNDx8");
                        const btn = callButtons[btnIndex];

                        await btn.click();

                        const phoneSelector = "p.SWIQUYQ > span > font";

                        try {
                            await page.waitForSelector(phoneSelector, { timeout: 5000 });
                            phoneNumber = await page.evaluate((selector) => {
                                const domEl = document.querySelector(selector);
                                return domEl?.textContent.trim();
                            }, phoneSelector);
                        } catch {
                            phoneNumber = "ندارد";
                        }

                        await page.goBack();

                        await new Promise(r => setTimeout(r, 1000));
                    }
                }
            } catch (error: any) {
                console.log("Phone extract error for index", i, ":", error.message);
            }

            result.push({ title, score, vote, address, phoneNumber });
        }

        return {
            status: HttpStatus.OK,
            data: result
        };
    }
}
