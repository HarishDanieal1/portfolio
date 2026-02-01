class ProjectModal {
  constructor() {
    this.modal = document.getElementById('projectModal');
    if (!this.modal) return;

    this.init();
  }

  init() {
    this.modal.addEventListener('show.bs.modal', (e) => this.handleModalShow(e));
  }

  handleModalShow(event) {
    const button = event.relatedTarget;
    const projectId = button.getAttribute('data-project');
    const project = PROJECTS_DATA[projectId];

    if (project) {
      this.populateModal(project);
    }
  }

  populateModal(project) {
    document.getElementById('projectImage').src = project.image;
    document.getElementById('projectTitle').textContent = project.title;
    document.getElementById('projectDescription').textContent = project.description;
    document.getElementById('projectTech').textContent = project.technologies;
    document.getElementById('projectRole').textContent = project.role;
    document.getElementById('projectDate').textContent = project.date;
    document.getElementById('projectCategory').textContent = project.category;
    document.getElementById('projectClient').textContent = project.client;
    document.getElementById('projectDateInfo').textContent = project.dateInfo;

    this.setProjectUrl(project.url);
    this.populateAchievements(project.achievements);
  }

  setProjectUrl(url) {
    const urlElement = document.getElementById('projectURL');
    if (url.includes('http')) {
      urlElement.innerHTML = `<a href="${url}" target="_blank">${url}</a>`;
    } else {
      urlElement.textContent = url;
    }
  }

  populateAchievements(achievements) {
    const achievementsList = document.getElementById('projectAchievements');
    achievementsList.innerHTML = '';

    achievements.forEach(achievement => {
      const li = document.createElement('li');
      li.textContent = achievement;
      achievementsList.appendChild(li);
    });
  }
}

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ProjectModal();
  });
} else {
  new ProjectModal();
}
