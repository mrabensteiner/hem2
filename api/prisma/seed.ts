
import { prisma } from "../lib/prisma";

async function main() {

  const settings = await prisma.systemSetting.createMany({
    data: [
      {
        name: "Frontend URL",
        key: "frontendUrl",
        value: "http://localhost:5173",
        description: "Basic Client URL"
      }, {
        name: "Backend URL",
        key: "backendUrl",
        value: "http://localhost:3000",
        description: "Basic Server URL"
      }
    ]
  });

  const adminrole = await prisma.role.create({
    data: {
      title: "Administrator",
      description: "All privileges",
      userAdd: true,
      userEditAll: true,
      projectAdd: true,
      projectViewAll: true,
      projectEditAll: true,
      projectHidePersonal: true,
      heuristicSetEditAll: true,
      ratingSetEditAll: true,
      statusEdit: true,
      roleEdit: true,
      systemSettingsEdit: true
    }
  });

  const managerrole = await prisma.role.create({
    data: {
      title: "Project and User Creator",
      description: "Can add users and projects, and view all porejcts",
      userAdd: true,
      projectAdd: true,
      heuristicSetEditOwn: true,
      ratingSetEditOwn: true
    }
  });

  const userrole = await prisma.role.create({
    data: {
      title: "Reviewer",
      description: "No system privileges",
      canBeEditedFrom: { connect: { id: managerrole.id }}
    }
  });

  let userAdmin = await prisma.user.create({
      data: {
        username: "admin",
        password: "admin",
        email: "admin@hem.com",
        firstname: "Adam",
        lastname: "Administrator",
        shortname: "AA",
        roleId: adminrole.id
      },
    }
  );

  let userManager = await prisma.user.create({
      data: {
        username: "manuelmanager",
        password: "manuelmanager",
        email: "man.ager@hem.com",
        firstname: "Manuel",
        lastname: "Manager",
        shortname: "MM",
        roleId: managerrole.id
      },
    }
  );

  let reviewer1 = await prisma.user.create({
      data: {
        username: "johndoe",
        password: "johndoe",
        email: "johndoe@hem.com",
        firstname: "John",
        lastname: "Doe",
        shortname: "JD",
        roleId: userrole.id
      },
    }
  );

  let reviewer2 = await prisma.user.create({
      data: {
        username: "maxmustermann",
        password: "maxmustermann",
        email: "maxmustermann@hem.com",
        firstname: "Max",
        lastname: "Mustermann",
        shortname: "MMu",
        roleId: userrole.id
      },
    }
  );

  let reviewer3 = await prisma.user.create({
      data: {
        username: "ronreviewer",
        password: "ronreviewer",
        email: "reviewer@hem.com",
        firstname: "Ron R.",
        lastname: "Reviewer",
        shortname: "RR",
        roleId: userrole.id
      },
    }
  );

  const status = await prisma.status.create({
    data: {
      title: "Draft"
    }
  });

  const statuses = await prisma.status.createMany({
    data: [
      {title: "Preparing", projectViewDetails: true},
      {title: "Evaluating", projectViewDetails: true, findingsAdd: true, findingsViewOwn: true, findingsEditOwn: true},
      {title: "Manager Review", projectViewDetails: true},
      {title: "Reviewer Rating", projectViewDetails: true, findingsViewAll: true, ratingEdit: true},
      {title: "Concluding", projectViewDetails: true},
      {title: "Finished", projectViewDetails: true},
    ]
  });

  let heuristicSet = await prisma.heuristicSet.create({
    data: {
      // https://www.nngroup.com/articles/ten-usability-heuristics/
      title: "Nielsen's 10 Usability Heuristics",
      description: " Jakob Nielsen's 10 general principles for interaction design. They are called \"heuristics\" because they are broad rules of thumb and not specific usability guidelines.",
      heuristics: {
        create: [
          {
            title: "#1: Visibility of System Status",
            description: "The design should always keep users informed about what is going on, through appropriate feedback within a reasonable amount of time."
          },
          {
            title: "#2: Match Between the System and the Real World",
            description: "The design should speak the users' language. Use words, phrases, and concepts familiar to the user, rather than internal jargon. Follow real-world conventions, making information appear in a natural and logical order."
          },
          {
            title: "#3: User Control and Freedom",
            description: "Users often perform actions by mistake. They need a clearly marked \"emergency exit\" to leave the unwanted action without having to go through an extended process."
          },
          {
            title: "#4: Consistency and Standards",
            description: "Users should not have to wonder whether different words, situations, or actions mean the same thing. Follow platform and industry conventions."
          },
          {
            title: "#5: Error Prevention",
            description: "Good error messages are important, but the best designs carefully prevent problems from occurring in the first place. Either eliminate error-prone conditions, or check for them and present users with a confirmation option before they commit to the action."
          },
          {
            title: "#6: Recognition Rather than Recall",
            description: "Minimize the user's memory load by making elements, actions, and options visible. The user should not have to remember information from one part of the interface to another. Information required to use the design (e.g. field labels or menu items) should be visible or"
          },
          {
            title: "#7: Flexibility and Efficiency of Use",
            description: "Shortcuts — hidden from novice users — may speed up the interaction for the expert user so that the design can cater to both inexperienced and experienced users. Allow users to tailor frequent actions."
          },
          {
            title: "#8: Aesthetic and Minimalist Design",
            description: "Interfaces should not contain information that is irrelevant or rarely needed. Every extra unit of information in an interface competes with the relevant units of information and diminishes their relative visibility."
          },
          {
            title: "#9: Help Users Recognize, Diagnose, and Recover from Errors",
            description: "Error messages should be expressed in plain language (no error codes), precisely indicate the problem, and constructively suggest a solution."
          },
          {
            title: "#10: Help and Documentation",
            description: "It’s best if the system doesn’t need any additional explanation. However, it may be necessary to provide documentation to help users understand how to complete their tasks."
          }
        ]
      }
    },
    include: {
      heuristics: true
    }
  });

  let ratingSet = await prisma.ratingSet.create({
      data: {
        // https://courses.isds.tugraz.at/hci/hci.pdf
        title: "Andrews' Severity Rating",
        ratings: {
          create: [
            { title: "Not a Problem at all", color: "#8888cc", textcolor: "white", value: 0 },
            { title: "Cosmetic Problem only", color: "#0670ac", textcolor: "white", value: 1 },
            { title: "Minor Problem", color: "#e7a711", textcolor: "white", value: 2 },
            { title: "Major Problem", color: "#c31111", textcolor: "white", value: 3 },
            { title: "Catastrophic Problem", color: "#b70693", textcolor: "white", value: 4 },
          ]
        }
      },
      include: {
        ratings: true
      }
    }
  );
  let positiveRatingSet = await prisma.ratingSet.create({
      data: {
        // https://cdn.isds.tugraz.at/hci/reports/ss2023/g5-09-kastner/he/he.html
        title: "Andrews' Positivity Rating",
        type: "POSITIVE",
        ratings: {
          create: [
            { title: "Not a Positive", color: "#aabbaa", textcolor: "white", value: 0 },
            { title: "Cosmetic Positive", color: "#00aa00", textcolor: "white", value: 1 },
            { title: "Minor Positive", color: "#009900", textcolor: "white", value: 2 },
            { title: "Major Positive", color: "#007700", textcolor: "white", value: 3 },
            { title: "Extremely Positive", color: "#004400", textcolor: "white", value: 4 },
          ]
        }
      },
      include: {
        ratings: true
      }
    }
  );

  let project = await prisma.project.create({
    data: {
      title: "Evaluation of tugraz.at",
      description: "This is an evaluation example of the web site tugraz.at",
      statusId: status.id,
      heuristicsetId: heuristicSet.id,
      positiveFindings: "RATING",
      ratingsetId: ratingSet.id,
      positiveratingsetId: positiveRatingSet.id,
      logo: {
        create: {
          filename: "tugraz.svg",
          path: "uploads/examples/tugraz.svg"
        }
      },
      Findings: {
        create: [
          {
            user: {connect: {id: reviewer1.id}},
            title: "Video on the Start Page",
            description: "The start page has a muted video that starts automatically.",
            recommendation: "Let it be controlled by the user",
            reproduction: "Writing details about where it can be found here...",
            images: {
              create: {
                filename: "tugraz.png",
                path: "uploads/examples/tugraz.png"
              }
            }
          },
          {
            user: {connect: {id: reviewer1.id}},
            title: "Study Programs",
            description: "This is the second item in the list.",
            recommendation: "Can be done better",
            reproduction: "Writing details about the location here...",
            images: {
              create: {
                filename: "studydata.png",
                path: "uploads/examples/studydata.png"
              }
            }
          },
          {
            user: {connect: {id: reviewer1.id}},
            title: "Consultation and Tips Boxes",
            description: "This is an item about the Consultation and Tips Boxes."
          },
          {
            user: {connect: {id: reviewer2.id}},
            title: "Description of Majors",
            description: "The Master Programe offers 8 specialisation."
          },
          {
            user: {connect: {id: reviewer2.id}},
            title: "Study Data",
            description: "A box at the top show the key facts about the program."
          },
          {
            user: {connect: {id: reviewer3.id}},
            title: "3x4 Grid of Master Programs at TU Graz",
            description: "A practical alternative to a long list."
          },
          {
            user: {connect: {id: reviewer3.id}},
            title: "Positive Finding",
            description: "Some things are done well.",
            positive: true,
            reviewed: true
          }
        ]
      }
    },
    include: {
      Findings: true
    }
  });

  // Add users to the project
  let uip = await prisma.userInProject.createMany({
    data: [
      {
        userId: userManager.id,
        projectId: project.id,
        projectRole: "MANAGER"
      },
      {
        userId: reviewer1.id,
        projectId: project.id,
        projectRole: "MEMBER"
      },
      {
        userId: reviewer2.id,
        projectId: project.id,
        projectRole: "MEMBER"
      },
      {
        userId: reviewer3.id,
        projectId: project.id,
        projectRole: "MEMBER"
      }
    ]
  })

  // Add heuristics and ratings to findings
  await prisma.finding.update({
    where: {id: project.Findings[0]?.id},
    data: {
      reviewed: true,
      heuristics: {connect: {id: heuristicSet.heuristics[0]?.id}},
      rating: {connect: {id: ratingSet.ratings[1]?.id}},
      userRatings: {
        create: [
          { userId: reviewer1.id, ratingId: ratingSet.ratings[2]?.id as string },
          { userId: reviewer2.id, ratingId: ratingSet.ratings[2]?.id as string },
          { userId: reviewer3.id, ratingId: ratingSet.ratings[3]?.id as string },
        ]
      }
    }
  });

  await prisma.finding.update({
    where: {id: project.Findings[1]?.id},
    data: {
      reviewed: true,
      heuristics: {connect: {id: heuristicSet.heuristics[0]?.id}},
      rating: {connect: {id: ratingSet.ratings[2]?.id}},
      userRatings: {
        create: [
          { userId: reviewer1.id, ratingId: ratingSet.ratings[4]?.id as string },
          { userId: reviewer2.id, ratingId: ratingSet.ratings[2]?.id as string },
          { userId: reviewer3.id, ratingId: ratingSet.ratings[3]?.id as string },
        ]
      }
    }
  });

  await prisma.finding.update({
    where: {id: project.Findings[1]?.id},
    data: {
      heuristics: {connect: {id: heuristicSet.heuristics[3]?.id}},
    }
  });

  await prisma.finding.update({
    where: {id: project.Findings[2]?.id},
    data: {
      heuristics: {connect: {id: heuristicSet.heuristics[9]?.id}},
    }
  });

  await prisma.finding.update({
    where: {id: project.Findings[3]?.id},
    data: {
      heuristics: {connect: {id: heuristicSet.heuristics[9]?.id}},
    }
  });

  await prisma.finding.update({
    where: {id: project.Findings[4]?.id},
    data: {
      heuristics: {connect: {id: heuristicSet.heuristics[9]?.id}},
    }
  });

  await prisma.finding.update({
    where: {id: project.Findings[5]?.id},
    data: {
      heuristics: {connect: {id: heuristicSet.heuristics[4]?.id}},
      rating: {connect: {id: ratingSet.ratings[3]?.id}}
    }
  });

  await prisma.finding.update({
    where: {id: project.Findings[6]?.id},
    data: {
      heuristics: {connect: {id: heuristicSet.heuristics[4]?.id}},
      rating: {connect: {id: positiveRatingSet.ratings[3]?.id}}
    }
  });

  await prisma.heuristicSet.create({
    data: {
      // https://www.nngroup.com/articles/ten-usability-heuristics/
      title: "Nielsen's 10 Usability Heuristics (colour-coded)",
      description: " Jakob Nielsen's 10 general principles for interaction design. They are called \"heuristics\" because they are broad rules of thumb and not specific usability guidelines.",
      heuristics: {
        create: [
          {
            title: "#1: Visibility of System Status",
            color: "#3c74b2", textcolor: "white",
            description: "The design should always keep users informed about what is going on, through appropriate feedback within a reasonable amount of time."
          },
          {
            title: "#2: Match Between the System and the Real World",
            color: "#00a790", textcolor: "white",
            description: "The design should speak the users' language. Use words, phrases, and concepts familiar to the user, rather than internal jargon. Follow real-world conventions, making information appear in a natural and logical order."
          },
          {
            title: "#3: User Control and Freedom",
            color: "#b0247b", textcolor: "white",
            description: "Users often perform actions by mistake. They need a clearly marked \"emergency exit\" to leave the unwanted action without having to go through an extended process."
          },
          {
            title: "#4: Consistency and Standards",
            color: "#e61c4b", textcolor: "white",
            description: "Users should not have to wonder whether different words, situations, or actions mean the same thing. Follow platform and industry conventions."
          },
          {
            title: "#5: Error Prevention",
            color: "#c75428", textcolor: "white",
            description: "Good error messages are important, but the best designs carefully prevent problems from occurring in the first place. Either eliminate error-prone conditions, or check for them and present users with a confirmation option before they commit to the action."
          },
          {
            title: "#6: Recognition Rather than Recall",
            color: "#638138", textcolor: "white",
            description: "Minimize the user's memory load by making elements, actions, and options visible. The user should not have to remember information from one part of the interface to another. Information required to use the design (e.g. field labels or menu items) should be visible or"
          },
          {
            title: "#7: Flexibility and Efficiency of Use",
            color: "#e72128", textcolor: "white",
            description: "Shortcuts — hidden from novice users — may speed up the interaction for the expert user so that the design can cater to both inexperienced and experienced users. Allow users to tailor frequent actions."
          },
          {
            title: "#8: Aesthetic and Minimalist Design",
            color: "#96702a", textcolor: "white",
            description: "Interfaces should not contain information that is irrelevant or rarely needed. Every extra unit of information in an interface competes with the relevant units of information and diminishes their relative visibility."
          },
          {
            title: "#9: Help Users Recognize, Diagnose, and Recover from Errors",
            color: "#1d8293", textcolor: "white",
            description: "Error messages should be expressed in plain language (no error codes), precisely indicate the problem, and constructively suggest a solution."
          },
          {
            title: "#10: Help and Documentation",
            color: "#716fb3", textcolor: "white",
            description: "It’s best if the system doesn’t need any additional explanation. However, it may be necessary to provide documentation to help users understand how to complete their tasks."
          }
        ]
      }
    }
  });
}

await main();
