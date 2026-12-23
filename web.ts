import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { CheckIcon, SearchIcon, thingPage } from "@earendil-works/pi-roam/v1/web";
import { searchMessages, WebSearch } from "./contract.ts";
import { taskMessages, TasksKind } from "./roam/tasks/contract.ts";

export default defineFacet((_host, self) => {
  self.contribute(Translations, [...searchMessages.translations, ...taskMessages.translations]);
  thingPage(self, WebSearch, {
    title: searchMessages.message("searchTitle"),
    icon: SearchIcon,
    configuration: true,
    views: [],
    hiddenLine: searchMessages.message("searchHidden"),
  });
  thingPage(self, TasksKind, {
    title: taskMessages.message("tasksTitle"),
    icon: CheckIcon,
    configuration: true,
    views: [],
  });
});
